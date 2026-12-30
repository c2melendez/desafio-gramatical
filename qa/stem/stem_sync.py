"""Project the native STEM receipts into five checkouts. Local projection with optional GitHub discovery."""
import argparse, hashlib, html, json, re, zipfile
from pathlib import Path
from datetime import datetime


REPOS=['Academia_Play','desafio-gramatical','academia-paa-phuma','precision-lab-lite','precision-lab-plus']
REFS=['curriculum/mm110','main','main','qa/syntax-audit-in625-a1','qa/syntax-audit-in625-a1']
# UN is the curriculum/mm110 consumer; AP/main is coordinator-only.
KEYS=['UNI','PLAY','SIM','LITE','PLUS']
CODES=['UN','AP','AA','SL','SP']
INDEX='qa/stem/Auditoria-STEM-UNI-ADM-SCI.html'
ADM='qa/certification/stem-adm-matrix-2026-12-16.json'
SCI='qa/certification/continuity.json'
START='<!-- stem-sync:v1 -->'
END='<!-- /stem-sync:v1 -->'
URL='https://github.com/c2melendez/'
def require(ok,msg):
    if not ok: raise ValueError(msg)
def digest(b):return hashlib.sha256(b).hexdigest()
def compact(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
def read(p):return p.read_bytes().decode()
def load(p):return json.loads(read(p))
def matrix(archive,meta):
    a=meta['artifact']; r=meta['run']; w=a['workflow_run']
    require(a['name']=='stem-implementation-audit' and not a['expired'] and
        r['path']=='.github/workflows/academia-play-contracts.yml' and
        r['event']=='push' and r['conclusion']=='success' and
        r['repository']['full_name']=='c2melendez/Academia_Play' and
        w['head_branch']==r['head_branch']=='main' and r['id']==w['id'] and
        w['head_repository_id']==w['repository_id']==r['repository']['id'] and
        r['head_sha']==w['head_sha'] and a['digest']=='sha256:'+digest(archive.read_bytes()),'procedencia del recibo')
    with zipfile.ZipFile(archive) as z:
        require(z.namelist()==['stem-implementation-audit.json'] and z.infolist()[0].file_size<20000000,'archivo inesperado')
        x=json.loads(z.read(z.namelist()[0]))
    require(x['heads'].get('AP')==r['head_sha'] and x['branches'].get('AP')=='main','identidad coordinador AP/main')
    require(x['authority']=='OBSERVATION_ONLY_NO_PASS_NO_REUSE' and not x['errors'] and
        x['matrix_75']['total']==75 and len(x['cells'])==40 and len(x['extended_cells'])==35,'matriz incompleta')
    result={}
    for c in x['cells']+x['extended_cells']:
        i=REPOS.index(c['repository'].removeprefix('c2melendez/'))
        key=KEYS[i]
        require(c['repository']=='c2melendez/'+REPOS[i] and c['head']==x['heads'][key]
            and x['branches'][key]==REFS[i] and c['vigence']['status']
            and re.fullmatch('[a-f0-9]{40}',c['head']),'identidad de celda')
        result[i,c['stem']]=c
    require(len(result)==75,'duplicados')
    return x,result

def native(root,i):
    repo='c2melendez/'+REPOS[i]
    if i==0:
        u=load(root/'continuity.json')
        require(u['repository_full_name']==repo and u['active_branch']==REFS[i],'rama UNI')
        def uni(m,cell):
            return ('continuity.json', 'Curso '+str(u['active_course_id'])+' · checkpoint de continuidad '+u['repo_head_sha'],
                    {'checkpoint':u['repo_head_sha'],'course':u['active_course_id']})
        return uni
    if i<3:
        a=load(root/ADM)
        rows={c['mechanism']:c for c in a['cells']}
        require(a['repository']==repo and len(rows)==len(a['cells'])==15,'matriz ADM')
        def adm(m,cell):
            row=rows[m]
            records={k:v['mechanisms'][m] for k,v in a.items() if k.startswith('stem_revalidation') and isinstance(v.get('mechanisms'),dict) and m in v['mechanisms']}
            info='Índice ADM · '+row['estado_legacy']+' / '+row['estado_vigencia']
            if records:info+=' · '+str(list(records.values())[-1].get('decision','Consultar revisión'))
            return ADM,info,{'row':row,'reviews':records}
        return adm
    x=load(root/SCI); v=x['v2_reconciliation']
    files=v['stem_sci_fichas_20261226']['files']
    require(x['repository']==repo and x['canonical_branch']==REFS[i] and len(files)==15,'mapa SCI')
    def sci(m,cell):
        row=v['stem_sci_cells_20261218']['cells'][cell]
        require(files[cell]=='qa/stem/'+m+'.md' and row['mechanism']==m,'celda SCI cruzada')
        refs={k:r for k,r in v.items() if isinstance(r,dict) and r.get('cell')==cell}
        info='Base SCI · '+row['state']
        if refs:
            k=max(refs,key=lambda key:(str(refs[key].get('recorded_utc','')),key))
            info+=' · '+k+' · '+str(refs[k].get('status','Consultar recibo'))
        return SCI,info,{'row':row,'reviews':refs}
    return sci

def sheet_text(raw,cell,external,prior):
    try:
        return raw.decode()
    except UnicodeDecodeError:
        # Only the generated region of UN-02 at 7f76bb2c is Latin-1.
        # Its original bytes are read-only. Never repair an unknown revision.
        if not external or cell!='UN-02' or digest(raw)!='09673075c3f30c8a00a5a9b47a1b975aba5f037bfff1871399b7216fd4ae7bae':
            raise
        left,tail=raw.split(START.encode())
        block,right=tail.split(END.encode())
        body=block.decode('latin1').replace('\r\n','\n')
        require(digest(body.encode())==prior.get('block'),'bloque externo modificado')
        return left.decode()+START+body+END+right.decode()

def preserve_external(prior,projected,old,new):
    # Outside ADM the note, source, receipt and block must still agree.
    # The fingerprint covers manual edits too. Leave the earlier cut intact.
    require(old==new and prior and all(prior.get(k)==v for k,v in projected.items()
            if k!='fingerprint'), 'otro consumidor requiere sincronización completa')

def latest_receipt(fetch):
    """Select the newest eligible artifact by creation time. Never downgrade on corrupt input."""
    page=1
    while True:
        batch=json.loads(fetch(f'artifacts?name=stem-implementation-audit&per_page=100&page={page}'))['artifacts']
        for a in sorted(batch,key=lambda a:a.get('created_at') or '',reverse=True):
            w=a['workflow_run']
            if a['expired'] or w['head_branch']!='main' or a['name']!='stem-implementation-audit':
                continue
            r=json.loads(fetch(f"runs/{int(w['id'])}"))
            if (r['event']=='push' and r['status']=='completed' and r['conclusion']=='success'
                    and r['path']=='.github/workflows/academia-play-contracts.yml'):
                return dict(artifact=a,run=r)
        require(len(batch)==100,'sin recibo transversal válido')
        page+=1

def github(path):
    import subprocess
    return subprocess.check_output(['gh','api','--hostname','github.com',
        'repos/c2melendez/Academia_Play/actions/'+path])

def snapshot(data,report,rows,meta):
    """Refresh all cells independently of local sheet publication."""
    stamp=report['observed_at']
    observed=datetime.fromisoformat(stamp)
    artifact=meta['artifact']['id']
    run=meta['run']['id']
    require(type(artifact) is int and type(run) is int and observed.tzinfo,'identidad del corte')
    cells={}
    for i,code in enumerate(CODES):
        for n in range(1,16):
            stem=f'STEM-{n:02}'
            cell=f'{code}-{n:02}'
            item=data[f'{i}-{n}']
            q=item['sync']
            require(item['id']==stem and q['cell']==cell and
                    observed>=datetime.fromisoformat(q['date']),'celda desplazada o recibo anterior')
            c=rows[i,stem]
            cells[cell]=dict(vigence=c['vigence']['status'],checkout=c['head'],action=c['next_action'])
            if code in ('AP','AA'):
                native=c.get('native_observation')
                if native is not None:
                    require(isinstance(native.get('legacy'),str) and native['legacy'] and
                            native.get('vigence') in ('VIGENTE','REVALIDACION_PENDIENTE',
                            'REABIERTO_POR_REGRESION','NO_VERIFICADO'),'observación ADM inválida')
                    cells[cell]['native']=dict(state=native['legacy'],vigence=native['vigence'])
    require(len(data)==len(rows)==len(cells)==75,'matriz incompleta')
    receipt=dict(date=stamp,artifact=artifact,run=URL+f'Academia_Play/actions/runs/{run}/artifacts/{artifact}',cells=cells)
    for key in ('PLAY','SIM'):
        review=report.get('adm_reconciliation',{}).get(key,{})
        if review:
            receipt.setdefault('adm',{})[key]={k:review[k] for k in ('status','reason') if k in review}
    return receipt

def project_receipt(document, report, rows, meta):
    """Retain each published snapshot independently from the mutable sheet layer."""
    document=document.replace('\r\n','\n')
    data=json.loads(document.split('const data=')[1].split(',states=',1)[0])
    receipt=snapshot(data,report,rows,meta)
    observed=datetime.fromisoformat(receipt['date'])
    artifact=receipt['artifact']
    prefix,tail=document.split('const latestReceipt=')
    previous,rest=tail.split(';\n',1)
    old=json.loads(previous)
    marker='const receiptHistory='
    raw,rest=rest.removeprefix(marker).split(';\n',1)
    require(marker+raw+';\n' in document and 'function selectedReceipt()' in rest,
            'lector de historial ausente')
    history=json.loads(raw)
    require(isinstance(history,list) and history,'historial ausente')
    ids=set()
    then=None
    for cut in [*history,old]:
        date=datetime.fromisoformat(cut['date'])
        require(cut['artifact'] not in ids and date.tzinfo and (then is None or date>then)
                and cut['cells'].keys()==receipt['cells'].keys(),'historial inconsistente')
        ids.add(cut['artifact'])
        then=date
    if receipt==old:
        return document
    require(observed>then and artifact not in ids,'recibo anterior o contradictorio')
    history.append(old)
    return prefix+'const latestReceipt='+compact(receipt)+';\n'+marker+compact(history)+';\n'+rest

def matrix_only(base,archive,meta):
    report,rows=matrix(archive,meta)
    path=base/REPOS[1]/INDEX
    original=read(path)
    result=project_receipt(original,report,rows,meta)
    return {} if result==original else {path:result}

def plan(base,archive,meta,*,adm_only=False):
    x,rows=matrix(archive,meta)
    run=meta['run']['id']; aid=meta['artifact']['id']
    link=URL+'Academia_Play/actions/runs/'+str(run)
    stamp=x['observed_at']
    target=base/REPOS[1]/INDEX
    original=read(target)
    front,tail=original.split('const data=')
    raw,back=tail.split(',states=',1)
    data=json.loads(raw)
    require(len(data)==75,'denominador del consolidado')
    changes={}
    for i,repo in enumerate(REPOS):
        root=base/repo
        local=native(root,i)
        folder='sistema-maestro/stem/' if not i else 'qa/stem/'
        url=URL+repo+'/blob/'+REFS[i]+'/'
        for n in range(1,16):
            m=f'STEM-{n:02}'; cell=f'{CODES[i]}-{n:02}'; c=rows[i,m]
            item=data[f'{i}-{n}']
            require(item['id']==m and item['project']==['UNI · MM-110','ADM · Play','ADM · PAA','SCI · Lite','SCI · Plus'][i],'fila desplazada')
            prior=item.get('sync',{})
            require(not prior or datetime.fromisoformat(prior['date'])<=datetime.fromisoformat(stamp),'recibo anterior al sincronizado')
            path=folder+m+'.md'; f=root/path
            external=adm_only and i not in (1,2)
            old=sheet_text(f.read_bytes(),cell,external,prior) if f.exists() else ''
            require(old or (not i and not prior),'ficha desaparecida '+path)
            require(old.count(START)==old.count(END) and old.count(START)<=1,'marcadores dañados')
            if START in old:
                left,b=old.split(START);inside,right=b.split(END)
                require(not prior or digest(inside.encode())==prior['block'],'edición concurrente del bloque '+path)
            else:
                require(not prior,'faltan marcadores '+path)
                left=old or '# '+m+' · '+item['title']+' · UNI MM-110\n'
                if i==0 and n==7 and not old:
                    left+='\n[Área MM-110](STEM-07-MM110-AREA.md) · [Aprendizaje racional](STEM-07-rational-learning.md)\n'
                left+='\n';right='\n'
            source,info,detail=local(m,cell)
            vig=c['vigence']['status']
            summary=' '.join(info.split())[:350]
            manual=left+right
            notes=[line.strip() for line in manual.splitlines() if re.match(r'^(?:Implementación observada:|\*\*(?:Dictamen|Siguiente acción|Próxima acción|Recomendación|Hallazgo|Bloqueo)|[-*] (?:Próxima acción|Hallazgo|Recomendación|Bloqueo))',line,re.I)]
            note=' '.join(notes[-1].replace('**','').split())[:500] if notes else ''
            evidence=digest(json.dumps(detail,sort_keys=True,ensure_ascii=False).encode())
            action=' '.join(str(c['next_action']).split())
            obs=('\n## Sincronización documental · '+cell+'\n\n'
                +'- [Informe transversal]('+link+') · '+stamp+' · artefacto '+str(aid)+'\n'
                +'- Implementación en ese corte · '+html.escape(c['state'])+' · vigencia · '+html.escape(vig)+'\n'
                +'- SHA observado '+('del coordinador ' if not i else '')+'· `'+c['head']+'`\n'
                +'- [Fuente nativa]('+url+source+') · '+html.escape(summary)+'\n'
                +'- Huella de la entrada local · `'+evidence+'`\n'
                +'- Acción del informe · '+html.escape(action)+'\n\n'
                +'Lectura documental. Contrastar con la revisión actual. No otorga aceptación, PASS ni REUSE. Registrar los hallazgos fuera de este bloque.\n')
            new=left+START+obs+END+right
            projected=dict(date=stamp,run=link,artifact=aid,cell=cell,sheet=url+path,
                source=url+source,local=summary,note=note,action=action,state=c['state'],vigence=vig,
                checkout=c['head'],block=digest(obs.encode()),fingerprint=digest(new.encode()))
            if external:
                preserve_external(prior,projected,old,new)
                continue
            if new!=old: changes[f]=new
            item['sync']=projected
    if 'id="stem-current"' not in front:
        front=front.replace('</h1>','''</h1>
<section id="stem-current" style="padding:16px;background:white;border-left:5px solid #08776e">
<b>Fichas sincronizadas · 75 celdas</b><p id="sync-cut"></p>
La tabla histórica y sus dictámenes se conservan abajo. Selecciona una celda para consultar su ficha, la fuente local y la acción del informe. La sincronización no concede PASS ni valida un cierre.</section>
<h2>Antecedentes del corte original</h2>''',1)
        front=front.replace('El filtro opera sobre la vigencia actual.', 'El filtro opera sobre la vigencia del corte original.')
        require("line('h3',x.project" in back,'lector desconocido')
        back=back.replace("line('h3',x.project","""const q=x.sync;
line('h3',q.cell+' · '+x.title);
line('b',q.state+' · '+q.vigence+' · '+q.date.slice(0,10));
line('p',q.local);if(q.note)line('p','Nota de la ficha · '+q.note);
line('p','Acción del informe · '+q.action);
line('a','Ficha '+q.cell).href=q.sheet;line('span',' · ');line('a','Fuente local').href=q.source;
line('span',' · ');line('a','Informe de Actions').href=q.run;
line('p','SHA observado en el informe · '+q.checkout);
line('small','ANTECEDENTE DEL CORTE ORIGINAL');
line('h3',x.project""",1)
        back=back.replace('for(let s of states)',"""$('sync-cut').textContent='Informe transversal del '+data['0-1'].sync.date.slice(0,10)+' · artefacto '+data['0-1'].sync.artifact+' · las notas locales pueden ser posteriores.';
for(let s of states)""",1)
        back=back.replace("r.id+' '+r.title+' '+r.scope","r.id+' '+r.title+' '+r.scope+' '+r.sync.cell+' '+r.sync.note+' '+r.sync.action+' '+r.sync.local")
    result=front+'const data='+compact(data)+',states='+back
    require('id="stem-current"' in result and 'const q=x.sync;' in result and "$('sync-cut').textContent" in result,'vista ausente')
    if 'id="sync-mode"' not in result:
        result=result.replace('<nav><select aria-label="Proyecto"', '<nav><select aria-label="Corte" id="sync-mode"><option value="sync">Informe sincronizado</option><option value="history">Antecedente original</option></select><select aria-label="Proyecto"',1)
        result=result.replace("if($('status').value&&r.state!==", """let shown=$('sync-mode').value==='history'?r.state:({'VIGENTE':'Vigente','REVALIDACIÓN PENDIENTE':'Revalidar','PARCIAL':'Parcial','PENDIENTE':'Pendiente','NO_VERIFICADO':'Sin verificar'}[r.sync.vigence]||'Sin verificar');if($('status').value&&shown!==""",1).replace("states.indexOf(r.state)","states.indexOf(shown)",1).replace("b.textContent=r.state","b.textContent=shown",1)
        result=result.replace("for(let s of states)","$('sync-mode').onchange=render;for(let s of states)",1)
        result=result.replace('El filtro opera sobre la vigencia del corte original.', 'Elige el corte de la matriz. La vigencia del informe sincronizado corresponde a la fecha del artefacto y puede diferir del estado local.')
        result=result.replace('Las doce vigentes','Las doce vigentes del corte original',1)
    require('b.textContent=shown' in result,'selector de cortes')
    result=project_receipt(result,x,rows,meta)
    if result!=original: changes[target]=result
    return changes

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('root',type=Path);p.add_argument('zip',type=Path,nargs='?');p.add_argument('metadata',type=Path,nargs='?')
    mode=p.add_mutually_exclusive_group()
    mode.add_argument('--matrix-only',action='store_true',help='actualizar las 75 celdas del HTML sin modificar fichas')
    mode.add_argument('--adm-only',action='store_true',help='solo ADM, sin cambiar el corte de UNI o SCI')
    p.add_argument('--write',action='store_true')
    args=p.parse_args()
    import tempfile
    if bool(args.zip)!=bool(args.metadata):
        p.error('se requieren ZIP y metadatos juntos')
    online=args.zip is None
    if online:
        meta=latest_receipt(github)
        temp=tempfile.TemporaryDirectory()
        args.zip=Path(temp.name)/'receipt.zip'
        args.zip.write_bytes(github(f"artifacts/{int(meta['artifact']['id'])}/zip"))
    else:
        meta=load(args.metadata)
    files=(matrix_only(args.root,args.zip,meta) if args.matrix_only else
           plan(args.root,args.zip,meta,adm_only=args.adm_only))
    if online:
        temp.cleanup()
        require(latest_receipt(github)['artifact']['id']==meta['artifact']['id'],
                'recibo cambiado durante la proyección, repetir')
    for path,body in files.items():
        print(path)
        if args.write:path.write_bytes(body.encode())
