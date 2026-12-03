// R229 exact selection of the 75 individually adjudicated successors.
// Historical R205 remains immutable. Candidate provider, not a production ledger.
import type {Level,Mode} from "./grammar";
import type {ScienceItem} from "./science-m1";
import {SCIENCE_LEVELS} from "./science-m1";
import {scienceR205LivePool} from "./science-cell-r205-activation";
import {cellR212Repairs} from "./science-cell-r212-c-repair";
import selection from "../../qa/certification/rdg/selections/NATURALES-01-R205.json" with {type:"json"};

export const CELL_R229_RECEIPT = {authority:"ADJUDICATED_SELECTION_PENDING_ACTIVATION",reviewHead:"1fecb90ab4e135b5b9eb6912e7d6bdce360fef34",run:47103408171,job:144242761028,new_pass:0} as const;
export const CELL_R229_SELECTION = [
 {
  "id": "science-m1-biologia-celula-construir-principiante-3",
  "content_sha256": "8007fe6c0023d89ff77dbc4f29c2b3d3e02b2614924e0e675102b146992ac0f1"
 },
 {
  "id": "science-m1-biologia-celula-construir-principiante-4",
  "content_sha256": "09649dc4136074beaf0bb44b4d96c5b7afd857524ee88c29d1395fe34712053a"
 },
 {
  "id": "science-m1-biologia-celula-construir-principiante-7",
  "content_sha256": "a9cb85df436cad0a45cd418cd8bee489cd128477bc2e51628095f65762430d08"
 },
 {
  "id": "science-m2-biologia-celula-construir-principiante-3",
  "content_sha256": "73c8e5e91900c5f8d89ceae9ab225f266dd10ac2a9d0559180dfbf3234dfb461"
 },
 {
  "id": "science-m2-biologia-celula-construir-principiante-6",
  "content_sha256": "9a79feedb48995f127f913f05e53a1e52c5ee480a7a04d249937431595ee9a1d"
 },
 {
  "id": "science-m2-biologia-celula-construir-principiante-7",
  "content_sha256": "cf6e15796922484370e09b5e6bd185d08d90f7b279277f648883663ca970e024"
 },
 {
  "id": "science-m3-biologia-celula-construir-principiante-2",
  "content_sha256": "1af4d0772f41a18b8e84210306f34d793cc9f564f6d978afa0a26d8d31e0b7ed"
 },
 {
  "id": "science-m3-biologia-celula-construir-principiante-5",
  "content_sha256": "6ada17225faba961ad688363ac27073d282d7c5e46deca63dff2db1ffa2f1a80"
 },
 {
  "id": "science-m3-biologia-celula-construir-principiante-6",
  "content_sha256": "e47d6d3c23b51ff38aff999df6abe335af55560fefd945b6856fd366928cd70a"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-2",
  "content_sha256": "29a067cfd2509cec132e892874be2549cbc17d00cb49a8104275b207f8dd3ec5"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-5",
  "content_sha256": "27ad7b0e4066300b7ca316de85c17e662db92913490d86af0147029510d519c4"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-7",
  "content_sha256": "0273da11238d801c9e7cad25d53f61ff9d5274c3785d3e3a3ad87356a14f3580"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-8",
  "content_sha256": "c8a620a8a614293bed0d7ce719a6bc0d00b07630cc08774c6e55fa18b690e153"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-9",
  "content_sha256": "6fd9e96a15f354b128cb17b7edd4a478e96ce1643a4cbb50438217037f91ffe2"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-10",
  "content_sha256": "0c8811abdf2982fd1597254e6769dd3f86c0c15e5797efdbe2cf01557e1da8ee"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-11",
  "content_sha256": "c3f29d687d68b94006aa3e69c6438e87ea822db9854cc5242007a2cb94082790"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-13",
  "content_sha256": "61f76b87bcd6ba74c16fea4d04ae32c3b9b5f7f7d3f17c66352626dd836767ea"
 },
 {
  "id": "science-m1-biologia-celula-construir-intermedio-14",
  "content_sha256": "41f38d4a76ea35b6f1d975511c6ff7d1250da4c599477392f2a7cc689d850a19"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-1",
  "content_sha256": "095b151e7e57cbc5557cdba40e683975658c060a7a6b7cf5665a421f853c206f"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-6",
  "content_sha256": "d7586811715031cbd10d5291611d8682fa2d1d0353f786602969f5691907f7e1"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-8",
  "content_sha256": "4850fed646de36e1af8ed6684f690c1f07a23bb998a6f49c1316193526b9377b"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-10",
  "content_sha256": "38850df830fb121350de3ac89ff57bc9c62be3d27d322c3a4ab6c04b7b47f0aa"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-11",
  "content_sha256": "8c38c074333a07d8c979c32bef2917686daa278c8d9dcca565431cbcc824226c"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-15",
  "content_sha256": "744cf6b69fae2b7293643e7973cbe58ba7ffbe6807dfeb6a092af0dbfc76454b"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-16",
  "content_sha256": "51df8814d4f169d436a7008e43f257b720fe9828c004d555cb8c5eb0750c3ae6"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-17",
  "content_sha256": "4c34814f12c08a9523e219ec3ab97697daa1015ec389c5e7f4d135c3b21290e1"
 },
 {
  "id": "science-m2-biologia-celula-construir-intermedio-18",
  "content_sha256": "ccef0389a46636aee1880f87657e1d1f973e99c8ac144b79807aa3bba1556aa5"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-1",
  "content_sha256": "c03b232a45a1d4b6dc9c0341df3033b8f51bd7b92f96dfe96d15d10805f22ea6"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-4",
  "content_sha256": "2b5add9b92a1538a43d490e69152fc8a2fec55d4b9c0a07d6b24497c0722b3a0"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-8",
  "content_sha256": "726786ae6624f6ee7c145a57d4c0484518195fa1064c7e3d53a0bb6f802ee6d1"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-9",
  "content_sha256": "363a0c8a460eff33a84dca4290b949adcc08da34672658b0323be7199c26bb10"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-10",
  "content_sha256": "1aa552b268e7f14994dc3241b0a767d5c832d48b2042bae0fdb1b7949b8218f1"
 },
 {
  "id": "science-m3-biologia-celula-construir-intermedio-13",
  "content_sha256": "e2d51f7b88220917c3e4f8593e4ce3026e11b24344e2acdea239805b51236f4a"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-2",
  "content_sha256": "1fe514aa92b1343a1958252636cf26f4ba0e47e3250539456f9daa068a0022ae"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-3",
  "content_sha256": "94f35aeb260be2646dade67a445cb160a3958a15d1e93158fae17f22901b93f5"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-4",
  "content_sha256": "af8186f87d231df32fc9a8e70090dfcd610ed769309ee6102a6be1797b58847b"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-7",
  "content_sha256": "fbe9601a67c2f8b47e557ee45ab17e48a8e1a449c815b99a3975128f9d372e01"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-10",
  "content_sha256": "1f2cd48264f1587f279aefd9813403567c55ebd18952174339a1ccaaebd70922"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-11",
  "content_sha256": "ef28b3f7713fe6e6cf992fe404fcbfeddecf50c53f0d51aec99ad1724c065b76"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-13",
  "content_sha256": "36f6a78e85aeba1538c0cc8d5daef9ff72297f9192a18a2b8ba554dd64144fa0"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-15",
  "content_sha256": "d46078ea031e800d413777d829533c716751bf4a0bac32dc24564ccb375b75e3"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-16",
  "content_sha256": "d7aae517b4ab3b64a5ac2093c8c1bdcfcb1b8ccbb7df92f10531fe19371b61a2"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-17",
  "content_sha256": "4413d79edb0a1a69618cd30c76df5562b26f88fb5da96010fa193fcf69bb60cf"
 },
 {
  "id": "science-m1-biologia-celula-construir-avanzado-18",
  "content_sha256": "f584e8c785143df0cebc5781b12c820d028ca7761a9e87ba786326e19e3dbcfd"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-2",
  "content_sha256": "7f00327f4a594af28fe8603df6be76ee52006ba048db7f852337e7d87a53dfd6"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-3",
  "content_sha256": "cb97386e67f966b9997c758fd12a352c668dc949c5d2020705f28f40d3b945b6"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-4",
  "content_sha256": "b55305986ea7e0c7e229338cc01a5fe7f7e2a556edda12823b081abacead45e8"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-5",
  "content_sha256": "6e67ece9531d39ec795123b8ed055a1c84cc9e5c74722254b460d3626ff99402"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-6",
  "content_sha256": "5d230058949ae21a9edf4d6c97cd29d4c73c43a89c83ba175f8b99c4f1947e95"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-9",
  "content_sha256": "5c9f16ef33d142ce2309c7e78e1247386ff0afa915b99bd3086dc78b93cedc4e"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-12",
  "content_sha256": "b1887d1a05cdf8053a225dea80fbfbac6a9e1ce53d174516681209e95e373d98"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-13",
  "content_sha256": "f177f2490bf538bb2c6ac0a88c0927a7659904dc08698e0a41342697e7a91df7"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-15",
  "content_sha256": "0f59405ccd49fec3e341ab88fb4eb798b0c3148b66c975f8886c1d029d755e67"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-19",
  "content_sha256": "a71631ab8b753e3e2958572adb9c1c244bcd4b31e5b8017f5c337db395da9bd6"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-21",
  "content_sha256": "3cb47f7415f2e5c51613e4001e5e45e552ef6baaac31506ac1d42639d25e7da0"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-22",
  "content_sha256": "ff1bf7f166e960a27f8ee40126d0f095102769b97d12306f279802f197784e80"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-23",
  "content_sha256": "8f112d60a8067280b347255cdf108b943f1c5e5ab147ac8a623451256fe36b90"
 },
 {
  "id": "science-m2-biologia-celula-construir-avanzado-24",
  "content_sha256": "924c753b417542ba020dc4f53644eda38e977830fb49083ba67184b7d843fe6f"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-0",
  "content_sha256": "e17aa2c855bc83aa98d5d7c697b995800e6379554182557a0de5ddfc32f78fc0"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-1",
  "content_sha256": "9860dcb2116e3819cd878722e0169c98528526e9825b44a54f07becb5c3a28af"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-2",
  "content_sha256": "f3d9daae94d771ade5912c3b8a5d4a819babc15c175fc08cdf1369ab2d331b05"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-3",
  "content_sha256": "1a40e2644434844ba9dac9c5c4acb9db895478db52a2498d47d4ca0d8dfe8c8d"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-4",
  "content_sha256": "967d0a3e5ef89a766369dad5af964c67bb0d42165a6382f52f433ee80e4ebe4c"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-7",
  "content_sha256": "63754691afe197dadef9330c240741f6f06605b7c5484891d185ad2da35e7d0c"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-8",
  "content_sha256": "986fc08202164ff534b83314e635d94a81b213a70bb026df5949fe43b61f1002"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-9",
  "content_sha256": "0de3aec6a1ff670e3ab696c39464a2cbb5b346c0b97580928255e1a7971f02b6"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-11",
  "content_sha256": "d19371e5afe1dcabda56f5c4cad4bbd6d648b6d405f15526537e8a035b4671a6"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-12",
  "content_sha256": "fb5b13e9778cc3c3c3ef04fd8a9369ac6562d5423d13a5e32e7c4436c06f10a4"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-13",
  "content_sha256": "d7a22190f88f8399c92335e2b5a9c2f5d8eb481f9fdeb216ed88559fbcca41c6"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-14",
  "content_sha256": "44e306d4009c33cd1b16d25bca67ef57d71231068f320584b6002188c6750d34"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-15",
  "content_sha256": "32f51332d8f9fce573f3964b02a1ecc54cbc560079af9a72981dcd4961a4768e"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-17",
  "content_sha256": "60611941de02032ea990e1d930b8c8292baa8b68f790b7b5b0dcdb18052879fc"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-20",
  "content_sha256": "c546f22ad68e6d8756d2d80d691067f9304d3db8942dcdbb4ddfee8b23f83093"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-22",
  "content_sha256": "f3cb3ebb473433a29c23b8161fe4a25a9079dc6788872828b8061b171b0fb7ab"
 },
 {
  "id": "science-m3-biologia-celula-construir-avanzado-23",
  "content_sha256": "479ebd59af15c43f0c88afdafbc32430d17be0472ac08e31d4ef5bb00852a1b6"
 }
] as const;
const eligible=new Set<string>(CELL_R229_SELECTION.map(q=>q.id));
const prior=new Set(selection.items.map(q=>q.id));
if(eligible.size!==75||prior.size!==375||[...eligible].some(id=>prior.has(id)))throw Error("R229 selection partition");
const expectedByLevel = new Map(SCIENCE_LEVELS.map(level=>[level,new Set(cellR212Repairs(level).map(r=>r.id))]));
if([...expectedByLevel.values()].reduce((n,ids)=>n+ids.size,0)!==75||[...expectedByLevel.values()].some(ids=>[...ids].some(id=>!eligible.has(id))))throw Error("R229 repair identity mismatch");
export function scienceR229CandidatePool(topic:string,subtopic:string,level:Level,mode:Mode):ScienceItem[]{
 const base=scienceR205LivePool(topic,subtopic,level,mode);
 if(topic!=="Biología"||subtopic!=="Célula"||mode!=="construir")return base;
 const repairs=new Map(cellR212Repairs(level).map(r=>[r.id,r.successor]));
 const matched=new Set<string>();
 const result=base.map(q=>{
  if(!eligible.has(q.id))return q;
  const successor=repairs.get(q.id);
  if(!successor||prior.has(q.id)||successor.id!==q.id||successor.level!==q.level||successor.mode!==q.mode||matched.has(q.id))throw Error("R229 successor identity "+q.id);
  matched.add(q.id);return successor;
 });
 if(matched.size!==repairs.size||result.length!==base.length)throw Error("R229 incomplete selection");
 return result;
}
