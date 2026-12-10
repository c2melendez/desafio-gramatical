import type {MathModel} from "./math-m1";
import {repairOperationR63Candidate} from "./math-operations-r63-candidate";
import {repairOperationR93Candidate} from "./math-operations-r93-candidate";
// Exact selected IDs only. This preactivation layer is deliberately not wired
// to public runtime until full R97 CI and native selection reconciliation pass.
export const R99_SELECTION=[
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-1",
    "previous_sha256": "1614ac913a5d5a637577fe7d0a919f45854b78008fe01e97966f0ffb8b3dbd4d",
    "candidate_sha256": "681c423bf63ed8300e8fa17a2cc05e73b9ad9de380a768e483c076bb44b4fcb5",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-2",
    "previous_sha256": "83787f7fa6b58395158b222925c285a76d68b5585d6ba0affad2d592d4ccd490",
    "candidate_sha256": "0c98c6505c7ab4c78da63dfb57a7e49dddfd24d6d403355d0f3aac4c24f0a408",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-3",
    "previous_sha256": "7ec99f82d46dcfe2bbb390e0429191ff26b3e73f5a0568ad20ac1976192b83e9",
    "candidate_sha256": "1af37b282ee1e6f0b46920a0e7ced4515960002c4b1d67a8e1efa772bf888233",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-4",
    "previous_sha256": "31b3edeb5f7d82724342fe5c4c27e44acdec13ccec5fc58b06ba01ba345ddedb",
    "candidate_sha256": "3addcb8ebc394034dbabdf086a659912aab6f459338260f422b98dc624e7e91c",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-5",
    "previous_sha256": "1fb45d8473ff9ebd22f587d892a45ae515b8cef13c70ca563fa8f990484a2357",
    "candidate_sha256": "320d6dc33dfbb8fe47005dbf8c5569971bfb63c2d1eed5661bbbf0a8926bcb4d",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-6",
    "previous_sha256": "7caf6b86fcc27d8099503e7968551e90db10e7ea08b077bfa78cca96426bb55d",
    "candidate_sha256": "b1eed83c63b6e95c5d0e61d8f4acbf036b99470b8c407524e5276f82b2d87d50",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-7",
    "previous_sha256": "2eeb7e6526d536116e09c3270fedd735044b6f4ffebcebeef46334f59fe94ecf",
    "candidate_sha256": "11281403e205dc2fabb5f7b6219dfc727ffb15d072e6f3d87d7abc6926e5fc62",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-9",
    "previous_sha256": "ef51f1c972de4436db215e33e9b5d2b2a6a88f2f8c0fdeaef6124dafb96e7ae8",
    "candidate_sha256": "54e811e0710b1ee08a626f3554af1ffa028b3227c66a75cd4c2f7cfced8a7812",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-10",
    "previous_sha256": "fce290ee08156f144121ccb6d2e0b0d1c57d39127ffce86acf14aa11fd796ace",
    "candidate_sha256": "2ca2ad3127294c6884011bb1cbb017e7b1b83be6fbe94511300cb63c086a7a56",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-11",
    "previous_sha256": "30e57049f7b2f623e8dcfa9f26909ccd9dabb9a99e33c675326bc639d5c7c12a",
    "candidate_sha256": "6434093f81e5c9e6580e87deb4876ce96e3e12136540e5ce63cbdf6d30c22a7e",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-12",
    "previous_sha256": "0fc75c8c08e3aa26cd45d1de9506b8de9c3e5b5735ddde3bb8c3785da5a02f20",
    "candidate_sha256": "9220b109750335a0a7f73b0029c65ece1e45e549de98058f4972c656447491b3",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-13",
    "previous_sha256": "6fefd28f706a1a55f3481779ea68e5b8b6458bbd9879543b7d9988394531a345",
    "candidate_sha256": "d371dd858090c324e41ff7736ebdf74e9ff8c1b432f139465f22da30730634ac",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-14",
    "previous_sha256": "a2f8ec72310465028353904fd411d6c5fde34265ae4e5c36c5ecee6c2fd16578",
    "candidate_sha256": "affa592937038bbe655aa898aeb3800b897e49c93377d5434a7c4c4d7cd9c699",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-15",
    "previous_sha256": "6ee55f84cf66d7f044c9185cbfa938f8b2f3f30c0f24a3742bce2893895a633e",
    "candidate_sha256": "6fd250250dfd76161858606e55a1417b23f5c52e654aa532393200f848b71029",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-17",
    "previous_sha256": "6611283d4fd79176a0dd154386c4ef44ef56f9be7b215c3a01582c3fb2097a8c",
    "candidate_sha256": "365af8533ab706a2cd1b7a83e35964b0b5352dcf18a4b25ff8aef4d33473048f",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-18",
    "previous_sha256": "4197276271c1fa7e51983fa1b6588ed35f59a6b1234ab841ddd96c176f916933",
    "candidate_sha256": "f04bb63458d558198d37c77752d528a63c66c29cb572ebb8416ecac397b57074",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-quiz-avanzado-19",
    "previous_sha256": "937ec10ed3568fc47bc5a8ca85858f42e2b92a555535a649d57a1f413459c9b9",
    "candidate_sha256": "12c1eb0fa0621660455506c13bf91ddfabaaae18298b6614fd0c940bc5cb039c",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m2-aritmetica-operaciones-quiz-avanzado-24",
    "previous_sha256": "0584f755035ca7c7c672416f557566f892145c2d00183e3793437289e13e899d",
    "candidate_sha256": "62ef5b377276b03db0f07672c57f68e8232729fafe7e333a5d4eedf6a45b691f",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-12",
    "previous_sha256": "83035882c41536f4df2419dbd431a34ccdd29760996d933356d8b8f908a40f5c",
    "candidate_sha256": "dc4e1a302d4e96a41d5f176da71228ba82e45544b57467a1b3c455d9fb0f0c49",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-13",
    "previous_sha256": "81131664658c9f928c9ea7babbbe4602babc3e5445b7ead33ce693964c5dcc9f",
    "candidate_sha256": "5fbe889f17776ecc71844af4188d41d5b81bef5c111a136e90b76cad62a72aec",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-14",
    "previous_sha256": "135dd8ebb6a6e611d1052003b0243db19983156f9c88d14d5cd406e43aaed75e",
    "candidate_sha256": "185226c4be09bf5df432cbdbe336a3739e4a855388971b5c7eeb994aca00474d",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-16",
    "previous_sha256": "569fe86e41f8ee51e71557e648fa37012eb16911a6f033cf8438015c62afa2e1",
    "candidate_sha256": "f33bc14cadedd27468eefcac278525d2f7688a1ac18541fba0f0ab29050e02ab",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-17",
    "previous_sha256": "23114013c44ad981b03b7812a3ef02532dbd286d7ff0dcf868bb397df023275d",
    "candidate_sha256": "4da463a0d9498d13805d802c738b98adb8df6b87e67b3619fe694e2bc5f91b30",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-18",
    "previous_sha256": "8457931f404dece2d733d469e86182484f2d7a4440387ddb7366dff1c881f039",
    "candidate_sha256": "bda5a18a7b32d2b06537b4e3a1b56931cc5394c86a69a4d35ff27538a99a1351",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-19",
    "previous_sha256": "8014e7f12d2dc5fa6a4413b87fa2b02abe516e9307da00057931b275be0ef248",
    "candidate_sha256": "876ff3910ceed4a5d8b0669d33ea311acb3a227141c2b214a4f5834ba00858f2",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-20",
    "previous_sha256": "405182492219c2fafd30fc0347c6ba70cde101e9c560e5d65af0b40a712fb857",
    "candidate_sha256": "a83e14c89c62736c81c9373fe0c34bf483d3fcad564143270fd03af57a830ccb",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-quiz-avanzado-21",
    "previous_sha256": "e82a572faa7158f9c7442f680820194a98f629235f5a65e3b21c9921438f9fd9",
    "candidate_sha256": "cca0939efdb2062820ea85ca0033f3a0e269332bd916b57d6a52120c49d19e56",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-0",
    "previous_sha256": "587b47dbe6bda5aeb44f948bfb06bdc2430d022caf35cdc95fbf566bc5713a93",
    "candidate_sha256": "c31de1809d78f45a6dc79cb9ee5e8529c90154c61149d398ccda8d6a0ceec9f1",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-2",
    "previous_sha256": "db9a53253246378173ec6163e623b29531a954ca1ba0d8d10fbd064faba2e396",
    "candidate_sha256": "233a78f0cc5675fc35d7f4c8167a7297afd1fba1c2a5c542b65866465f8d8e5b",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-3",
    "previous_sha256": "6089811eb8e07e2bf013e46a5f83fb6ca3497ff80a681c12f91ac847769f98ac",
    "candidate_sha256": "c5aae2e19838a63f9f90b17ab0ff46e87e4f7e259b02f9b0b1adfdc2522c7173",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-4",
    "previous_sha256": "31d3aba56dc7d37c878cf4517982e8277804bdcd54fab258eeef5b77d65ef735",
    "candidate_sha256": "9dd00eea429ef455fe823f9d8b5b74c2d36701e1293f03732f55ac4dc87f6b4c",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-5",
    "previous_sha256": "97e273d9daedb05a89529aaea9e7fca302cf35dfc79e4388c879a0aa41e3a59c",
    "candidate_sha256": "7d476c267f079d73e354ff73f6bc131009d3d47fe575f7dc47cd64ee03188950",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-6",
    "previous_sha256": "ee2470371f8526bec232291407faffe321e9c1755b5678c699554267a2a11307",
    "candidate_sha256": "674104e09f2128566511bad0c6b0a5cf8eec155b36a0251d80f55aa171f6c9b6",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-7",
    "previous_sha256": "639d9177f347ba7d166da603347d206a2691db77540d625686370001f2f97bc9",
    "candidate_sha256": "d763eb74012f33dc15be1b30c8932a21c3d73dce8d3bd2d9e3cafcba3b7aa425",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-8",
    "previous_sha256": "b620132ffe50547078fc12241f128a5c2bd335628485df65ef0d4f37944fad47",
    "candidate_sha256": "095e70778c424c18097929b42ad4ac865a76e362b8c9c318a5053854e71e6259",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-10",
    "previous_sha256": "9c72022788079a06d769ced9ee41c01a9fa5aac19d79325ab7b5770e6f49d1e9",
    "candidate_sha256": "27b6fe246339b6ff2fa1f906d73d6346ae38d2619b5672b926a1b10677606d9a",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-11",
    "previous_sha256": "54907cd3882d3266a9c67aa9e375c1a72afc48a21b7f4b8408dbb2e5fb8bf68b",
    "candidate_sha256": "17af96017d22dac834c6517821b1c0810e3bf53088375c940093d1352cd590ba",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-12",
    "previous_sha256": "318c730423bfd82ac2d5f891a8ca8a09c7332f15d6c31c8dd31b1c563f25c16b",
    "candidate_sha256": "ae8011d6b8adf163428c57cd1d4dfd93d5a8937e68d56afda3c09b7945c51d0a",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-13",
    "previous_sha256": "2124795627d093180a2ed4e93ec97705616ff3111765d5beeb720542d8ff5d0d",
    "candidate_sha256": "a60c5c27127725da75b4b93f8da31c75f8b25588a9c8704c0f177210ccc1eefe",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-14",
    "previous_sha256": "686aeeba41b2258a16ec2289a69bccaadd41291a60658fd209f7ff89410ca624",
    "candidate_sha256": "a756223d259a397d69127754e55ddc686711e4b6ebdc497a1542314848ae3872",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-15",
    "previous_sha256": "b7b9504580020781ddc24926b04e003f2348510528a4413f67c69fd84eb7e479",
    "candidate_sha256": "c39904a44cd1cfff342ae5f8edc3de88e295f5b2906349551bf842fcbe8eece6",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-16",
    "previous_sha256": "bf34425a7e22e9afa3cd41ab3a3a33649c2e31344df3290cc2826700e5800719",
    "candidate_sha256": "d449dd2a07bf639a2dd60d55308f3b6230bbb39f94281e2aef74bfd218ea81df",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-18",
    "previous_sha256": "c1f80b09a38f23eb71969f8dfabe82a40f7545a2744a1b927ec8c698c49e97e1",
    "candidate_sha256": "fcbceff37bc6e25397142a79e093a2c12801f423528de9f62aeb8392f5f6ecea",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m1-aritmetica-operaciones-construir-avanzado-19",
    "previous_sha256": "3f2e2045ba7d9e529c8a66e819d2f451594db0c5e474bc32917026c5a0124935",
    "candidate_sha256": "51f172a9a3ea1f8140aa1e59c30c0f79eb5a90fd04dd732af8b3ee51a1e97a56",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m2-aritmetica-operaciones-construir-avanzado-24",
    "previous_sha256": "e741671374761252d9fb2b57aa74c71a9f32848ebf9ec20190d09a199ef09cee",
    "candidate_sha256": "768934e30728ac8f3008427ecdeff997bb76784ad43a4ab39315faa6ce1dbd2c",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-12",
    "previous_sha256": "ca5af24d4e2b556378d46c6a5420292e8aa43464fbd1d14c255fe50232b65794",
    "candidate_sha256": "dba104f0ceed5f4735b232a3baf50f7e0fd6a9a8684030fc0b490551ca35eba6",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-13",
    "previous_sha256": "a2e1b7a5575034bed57822c2c9436fe6a44db0270d9bf360031226c5760ac1e9",
    "candidate_sha256": "9eaf273a9c3b5b3e5500795d28bfd1f4ca3a85cee6ed631aecb57df7216be5e8",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-14",
    "previous_sha256": "b672090ebe6e2ca91595c159b200d01178987c494b2f7d4b70f7d39d45f4005a",
    "candidate_sha256": "82b19d85a5351854807fde6cccbae55dc24ab7616a3e1a1a8d74825aac1ca79d",
    "objective_ids": [
      "OP-01",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-15",
    "previous_sha256": "7e2af034f8947ada9d4df2ffd05f3bd66f080982c5f573b3dca823e89fbafc3e",
    "candidate_sha256": "b2dd58dab4d172d7903408c9f754567a12c562e7fd5ce8926a22e36c7a415bb5",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-17",
    "previous_sha256": "40ea8f2be28550b22fdc55053e7d8c9582a7dbdac6c60289000c693203c6e017",
    "candidate_sha256": "ff8f7e1b8dfe7e9c6865d998f441a5d491777667ca0811d30af260c9a29bfa46",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-18",
    "previous_sha256": "bda57c5caf377ccc3949bd0ccd3c598911e35531f37857cbe2793f06a243730a",
    "candidate_sha256": "360ae9c59b71c80dcb301cd00443a2ee5ddb25ad6f29b8557785f74337eddcd8",
    "objective_ids": [
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-19",
    "previous_sha256": "06fdc0b2879b76e072c465625cb73908717fdb9ba1d4289fda60613b5d02033e",
    "candidate_sha256": "a8243f927337aa89c791c90fa8c5a7e26a47909a6e9e861ee3c3d3927a25c188",
    "objective_ids": [
      "OP-01",
      "OP-03"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-20",
    "previous_sha256": "a71923756455bf56a72a7f399f524f9872ebea866878dbcdccedca15a7fb04d7",
    "candidate_sha256": "953b7e8c8d5e5bf1afcbc81784fb850a30ecf9a93487326b6b57959ac29d406e",
    "objective_ids": [
      "OP-01",
      "OP-03",
      "OP-04"
    ]
  },
  {
    "id": "math-m3-aritmetica-operaciones-construir-avanzado-21",
    "previous_sha256": "624718fbfffafe8e3d32daf763c3bc6ba2360793cd2af51094121f5422bbdd11",
    "candidate_sha256": "cab90487d3169aa0afe483e051562c2605f224de4e582faffb5063a66e93afdc",
    "objective_ids": [
      "OP-03"
    ]
  }
] as const;
const approved=new Set<string>(R99_SELECTION.map(q=>q.id));
export function projectR99Activation(q:MathModel):MathModel{
 if(!approved.has(q.id))return q;
 const candidate=repairOperationR93Candidate(repairOperationR63Candidate(q));
 if(candidate===q)throw Error("R99 predecessor not eligible "+q.id);
 return candidate;
}
