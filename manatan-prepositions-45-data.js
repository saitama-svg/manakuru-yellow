/* マナ単｜英語・前置詞 第4編・第5編（ユーザー提供教材データを基準に統合） */
(()=>{
  const root=window.MANAKURU_MANATAN_PREPOSITION_EXTENSIONS;
  if(!root||!Array.isArray(root.chapters)){
    console.error("前置詞 第2・3編のデータが先に読み込まれていません。");
    return;
  }
  const additions=[
  {
    "id": "manatan-prepositions-chapter4-highschool-basic",
    "title": "前置詞 第4編（高校基礎前置詞）",
    "level": "高校基礎",
    "description": "中学校で学んだ基本的な前置詞を土台として、高校英語・高校入試以降で必要となる前置詞を学びます。",
    "expressionCount": 18,
    "questionCount": 36,
    "questionFormats": [
      {
        "name": "日本語から英語",
        "count": 18
      },
      {
        "name": "英文の空欄補充",
        "count": 18
      }
    ],
    "expressions": [
      {
        "term": "beyond",
        "meaning": "～を越えて、～の向こうに"
      },
      {
        "term": "despite",
        "meaning": "～にもかかわらず"
      },
      {
        "term": "beneath",
        "meaning": "～の下に（やや改まった表現）"
      },
      {
        "term": "underneath",
        "meaning": "～の下側に、～の真下に"
      },
      {
        "term": "upon",
        "meaning": "～の上に（onより改まった表現）"
      },
      {
        "term": "toward",
        "meaning": "～の方へ、～に向かって"
      },
      {
        "term": "onto",
        "meaning": "～の上へ（移動）"
      },
      {
        "term": "via",
        "meaning": "～を経由して"
      },
      {
        "term": "per",
        "meaning": "～につき、～ごとに"
      },
      {
        "term": "regarding",
        "meaning": "～に関して"
      },
      {
        "term": "unlike",
        "meaning": "～と違って、～とは異なり"
      },
      {
        "term": "amid",
        "meaning": "～の最中に、～に囲まれて"
      },
      {
        "term": "alongside",
        "meaning": "～の横に、～と並んで"
      },
      {
        "term": "besides",
        "meaning": "～に加えて、～のほかに"
      },
      {
        "term": "including",
        "meaning": "～を含めて"
      },
      {
        "term": "excluding",
        "meaning": "～を除いて"
      },
      {
        "term": "aboard",
        "meaning": "～に乗って"
      },
      {
        "term": "versus",
        "meaning": "～対～、～と対戦して"
      }
    ],
    "entries": [
      {
        "number": 1,
        "format": "meaning-to-expression",
        "question": "～を越えて、～の向こうに（ある範囲・限界を越えて）",
        "answer": "beyond",
        "answerPoint": "ある範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 2,
        "format": "meaning-to-expression",
        "question": "～にもかかわらず",
        "answer": "despite",
        "answerPoint": "後ろに名詞・代名詞・動名詞などを置きます。despite ofとはしません。"
      },
      {
        "number": 3,
        "format": "meaning-to-expression",
        "question": "～の下に（やや改まった表現）",
        "answer": "beneath",
        "answerPoint": "underに近い意味ですが、比較的改まった表現です。"
      },
      {
        "number": 4,
        "format": "meaning-to-expression",
        "question": "～の下側に、～の真下に（覆われている位置を強調することがある）",
        "answer": "underneath",
        "answerPoint": "underやbeneathと意味が重なり、覆われた下側を表すことがあります。"
      },
      {
        "number": 5,
        "format": "meaning-to-expression",
        "question": "～の上に（onより改まった表現）",
        "answer": "upon",
        "answerPoint": "onに近い改まった表現で、once upon a timeなどの定型表現にも使われます。"
      },
      {
        "number": 6,
        "format": "meaning-to-expression",
        "question": "～の方へ、～に向かって（到着するとは限らない方向）",
        "answer": "toward",
        "answerPoint": "方向を示し、必ずしも到着を意味しません。"
      },
      {
        "number": 7,
        "format": "meaning-to-expression",
        "question": "～の上へ（移動して表面に乗る）",
        "answer": "onto",
        "answerPoint": "何かの表面に向かって移動し、そこに乗ることを表します。"
      },
      {
        "number": 8,
        "format": "meaning-to-expression",
        "question": "～を経由して",
        "answer": "via",
        "answerPoint": "途中で経由する場所や経路を表します。"
      },
      {
        "number": 9,
        "format": "meaning-to-expression",
        "question": "～につき、～ごとに",
        "answer": "per",
        "answerPoint": "数量・速度・割合などの単位を表します。"
      },
      {
        "number": 10,
        "format": "meaning-to-expression",
        "question": "～に関して",
        "answer": "regarding",
        "answerPoint": "aboutに近く、やや改まった表現です。"
      },
      {
        "number": 11,
        "format": "meaning-to-expression",
        "question": "～と違って、～とは異なり",
        "answer": "unlike",
        "answerPoint": "比較・対照を表します。"
      },
      {
        "number": 12,
        "format": "meaning-to-expression",
        "question": "～の最中に、～に囲まれて",
        "answer": "amid",
        "answerPoint": "ある状況や出来事の中・最中を表します。"
      },
      {
        "number": 13,
        "format": "meaning-to-expression",
        "question": "～の横に、～と並んで",
        "answer": "alongside",
        "answerPoint": "横に並ぶ位置関係を表します。"
      },
      {
        "number": 14,
        "format": "meaning-to-expression",
        "question": "～に加えて、～のほかに",
        "answer": "besides",
        "answerPoint": "場所を表すbesideとは異なり、追加を表します。"
      },
      {
        "number": 15,
        "format": "meaning-to-expression",
        "question": "～を含めて",
        "answer": "including",
        "answerPoint": "対象の中に含まれるものを示します。"
      },
      {
        "number": 16,
        "format": "meaning-to-expression",
        "question": "～を除いて",
        "answer": "excluding",
        "answerPoint": "対象から除外するものを示します。"
      },
      {
        "number": 17,
        "format": "meaning-to-expression",
        "question": "～に乗って（船・飛行機など）",
        "answer": "aboard",
        "answerPoint": "船・飛行機などの乗り物に乗っている状態を表します。"
      },
      {
        "number": 18,
        "format": "meaning-to-expression",
        "question": "～対～、～と対戦して",
        "answer": "versus",
        "answerPoint": "対戦や対立の関係を示します。"
      },
      {
        "number": 19,
        "format": "fill-in",
        "question": "The village is □ the mountains, on the other side.",
        "answer": "beyond",
        "answerPoint": "ある範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 20,
        "format": "fill-in",
        "question": "□ the bad weather, the team finished the game.",
        "answer": "Despite",
        "answerPoint": "後ろに名詞・代名詞・動名詞などを置きます。despite ofとはしません。"
      },
      {
        "number": 21,
        "format": "fill-in",
        "question": "The river flows □ the bridge.（やや改まった表現）",
        "answer": "beneath",
        "answerPoint": "underに近い意味ですが、比較的改まった表現です。"
      },
      {
        "number": 22,
        "format": "fill-in",
        "question": "The dog was hiding □ the blanket, where nobody could see it.",
        "answer": "underneath",
        "answerPoint": "underやbeneathと意味が重なり、覆われた下側を表すことがあります。"
      },
      {
        "number": 23,
        "format": "fill-in",
        "question": "Once □ a time, there lived a king.",
        "answer": "upon",
        "answerPoint": "onに近い改まった表現で、once upon a timeなどの定型表現にも使われます。"
      },
      {
        "number": 24,
        "format": "fill-in",
        "question": "The child ran □ the gate but stopped before reaching it.",
        "answer": "toward",
        "answerPoint": "方向を示し、必ずしも到着を意味しません。"
      },
      {
        "number": 25,
        "format": "fill-in",
        "question": "The cat jumped from the floor □ the table.",
        "answer": "onto",
        "answerPoint": "何かの表面に向かって移動し、そこに乗ることを表します。"
      },
      {
        "number": 26,
        "format": "fill-in",
        "question": "We traveled to Rome □ Paris.",
        "answer": "via",
        "answerPoint": "途中で経由する場所や経路を表します。"
      },
      {
        "number": 27,
        "format": "fill-in",
        "question": "This train travels at 100 kilometers □ hour.",
        "answer": "per",
        "answerPoint": "数量・速度・割合などの単位を表します。"
      },
      {
        "number": 28,
        "format": "fill-in",
        "question": "I have a question □ your last email.",
        "answer": "regarding",
        "answerPoint": "aboutに近く、やや改まった表現です。"
      },
      {
        "number": 29,
        "format": "fill-in",
        "question": "□ my brother, I enjoy reading books.",
        "answer": "Unlike",
        "answerPoint": "比較・対照を表します。"
      },
      {
        "number": 30,
        "format": "fill-in",
        "question": "The village remained quiet □ the storm.",
        "answer": "amid",
        "answerPoint": "ある状況や出来事の中・最中を表します。"
      },
      {
        "number": 31,
        "format": "fill-in",
        "question": "A small boat sailed □ the large ship.",
        "answer": "alongside",
        "answerPoint": "横に並ぶ位置関係を表します。"
      },
      {
        "number": 32,
        "format": "fill-in",
        "question": "□ mathematics, she also studies science and English.",
        "answer": "Besides",
        "answerPoint": "場所を表すbesideとは異なり、追加を表します。"
      },
      {
        "number": 33,
        "format": "fill-in",
        "question": "There are 20 students in the class, □ two new students.",
        "answer": "including",
        "answerPoint": "対象の中に含まれるものを示します。"
      },
      {
        "number": 34,
        "format": "fill-in",
        "question": "The total cost is 3,000 yen, □ tax.",
        "answer": "excluding",
        "answerPoint": "対象から除外するものを示します。"
      },
      {
        "number": 35,
        "format": "fill-in",
        "question": "All passengers were □ the ship before it left the port.",
        "answer": "aboard",
        "answerPoint": "船・飛行機などの乗り物に乗っている状態を表します。"
      },
      {
        "number": 36,
        "format": "fill-in",
        "question": "The final match is Japan □ Canada.",
        "answer": "versus",
        "answerPoint": "対戦や対立の関係を示します。"
      }
    ]
  },
  {
    "id": "manatan-prepositions-chapter5-advanced-and-comparison",
    "title": "前置詞 第5編（高校発展・使い分け）",
    "level": "高校発展・使い分け",
    "description": "高校発展の複合前置詞14種類と、第1～4編の既習表現を使った18組の使い分けを学びます。比較問題は新規語彙ではなく、意味や用法の違いを確認する復習・応用問題です。",
    "expressionCount": 50,
    "expressionCountLabel": "14表現＋18組の比較",
    "questionCount": 100,
    "questionFormats": [
      {
        "name": "日本語から英語",
        "count": 50
      },
      {
        "name": "英文の空欄補充",
        "count": 50
      }
    ],
    "expressions": [
      {
        "term": "due to",
        "meaning": "～が原因で、～のために",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "owing to",
        "meaning": "～が原因で、～のために",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in spite of",
        "meaning": "～にもかかわらず",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "regardless of",
        "meaning": "～にかかわらず、～を考慮せずに",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in addition to",
        "meaning": "～に加えて",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "apart from",
        "meaning": "～を除いて、～は別として",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in terms of",
        "meaning": "～の観点から、～の点で",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "on behalf of",
        "meaning": "～を代表して、～の代理として",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in favor of",
        "meaning": "～に賛成して、～を支持して",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in case of",
        "meaning": "～の場合には",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "prior to",
        "meaning": "～より前に",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "contrary to",
        "meaning": "～に反して",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "in accordance with",
        "meaning": "～に従って、～と一致して",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "with regard to",
        "meaning": "～に関して",
        "group": "高校発展の複合前置詞"
      },
      {
        "term": "above",
        "meaning": "基準より高い位置にあり、接触していない状態を表す「～より上に」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "over",
        "meaning": "何かを覆うように、またはその上を越えて「～の上に」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "below",
        "meaning": "基準より低い位置に（接触・覆いを特に示さず）",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "under",
        "meaning": "何かの真下に、または何かに覆われて「～の下に」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "beneath",
        "meaning": "～の下に（比較的改まった・文学的な表現）",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "underneath",
        "meaning": "～の下側に、特に何かに隠れている位置を強調して",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "beside",
        "meaning": "～のすぐ横に、～のそばに",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "besides",
        "meaning": "～に加えて、～のほかに",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "between",
        "meaning": "はっきり区別できる2つのものの間に",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "among",
        "meaning": "集団やまとまりの中に、～に囲まれて",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "across",
        "meaning": "反対側へ向かって表面や場所を横切って",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "through",
        "meaning": "何かの内部を通り抜けて",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "in",
        "meaning": "ある空間の内部に存在して",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "into",
        "meaning": "外から内部へ移動して",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "on",
        "meaning": "何かの表面に接触して存在して",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "onto",
        "meaning": "表面に向かって移動し、そこに乗って",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "to",
        "meaning": "到着点・行き先を示す「～へ」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "toward",
        "meaning": "到着するとは限らない方向を示す「～の方へ」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "by",
        "meaning": "受動態で、動作を行った人・行為者を示す「～によって」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "with",
        "meaning": "動作に使う道具を示す「～を使って」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "by",
        "meaning": "ある期限までに、遅くとも～までに",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "until",
        "meaning": "ある時点まで動作や状態が続く「～まで」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "for",
        "meaning": "3時間など、期間の長さを表す「～の間」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "during",
        "meaning": "映画や会議など、出来事が行われている「～の間に」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "since",
        "meaning": "2020年など、ある時点を起点として「～以来」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "for",
        "meaning": "3年間など、継続している期間を表す「～の間」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "like",
        "meaning": "～のように、～に似て",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "as",
        "meaning": "役割や資格を示す「～として」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "except",
        "meaning": "あるものを除外して「～を除いて」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "besides",
        "meaning": "あるものを追加して「～に加えて」",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "despite",
        "meaning": "～にもかかわらず（1語の表現）",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "in spite of",
        "meaning": "～にもかかわらず（3語の表現）",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "past",
        "meaning": "道沿いの目印などを通り過ぎて",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "beyond",
        "meaning": "山や限界などを越えた向こう側に",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "during",
        "meaning": "出来事や期間の最中に",
        "group": "前置詞の細かな使い分け（18組）"
      },
      {
        "term": "throughout",
        "meaning": "ある期間の最初から最後までずっと",
        "group": "前置詞の細かな使い分け（18組）"
      }
    ],
    "entries": [
      {
        "number": 1,
        "format": "meaning-to-expression",
        "question": "～が原因で、～のために（dueを使った表現）",
        "answer": "due to",
        "answerPoint": "原因を表します。"
      },
      {
        "number": 2,
        "format": "meaning-to-expression",
        "question": "～が原因で、～のために（やや改まった表現）",
        "answer": "owing to",
        "answerPoint": "due toと近い意味で、比較的改まった表現です。"
      },
      {
        "number": 3,
        "format": "meaning-to-expression",
        "question": "～にもかかわらず（3語の表現）",
        "answer": "in spite of",
        "answerPoint": "despiteと基本的に同じ意味ですが、3語の表現です。"
      },
      {
        "number": 4,
        "format": "meaning-to-expression",
        "question": "～にかかわらず、～を考慮せずに",
        "answer": "regardless of",
        "answerPoint": "条件や結果などを考慮しないことを表します。"
      },
      {
        "number": 5,
        "format": "meaning-to-expression",
        "question": "～に加えて",
        "answer": "in addition to",
        "answerPoint": "何かに別のものを加えることを表し、後ろに名詞や動名詞が続きます。"
      },
      {
        "number": 6,
        "format": "meaning-to-expression",
        "question": "～を除いて、～は別として",
        "answer": "apart from",
        "answerPoint": "文脈によって「除外」と「別として」の意味になります。"
      },
      {
        "number": 7,
        "format": "meaning-to-expression",
        "question": "～の観点から、～の点で",
        "answer": "in terms of",
        "answerPoint": "価格・能力・時間など、特定の観点から評価するときに使います。"
      },
      {
        "number": 8,
        "format": "meaning-to-expression",
        "question": "～を代表して、～の代理として",
        "answer": "on behalf of",
        "answerPoint": "人や集団を代表して行動することを表します。"
      },
      {
        "number": 9,
        "format": "meaning-to-expression",
        "question": "～に賛成して、～を支持して",
        "answer": "in favor of",
        "answerPoint": "提案や考えなどを支持することを表します。"
      },
      {
        "number": 10,
        "format": "meaning-to-expression",
        "question": "～の場合には",
        "answer": "in case of",
        "answerPoint": "ある事態が起きた場合を表します。"
      },
      {
        "number": 11,
        "format": "meaning-to-expression",
        "question": "～より前に（やや改まった表現）",
        "answer": "prior to",
        "answerPoint": "beforeに近い意味で、より改まった表現です。"
      },
      {
        "number": 12,
        "format": "meaning-to-expression",
        "question": "～に反して",
        "answer": "contrary to",
        "answerPoint": "予想・考え・一般的な見方などと反対であることを表します。"
      },
      {
        "number": 13,
        "format": "meaning-to-expression",
        "question": "～に従って、～と一致して",
        "answer": "in accordance with",
        "answerPoint": "規則・指示・方針などに従うことを表します。"
      },
      {
        "number": 14,
        "format": "meaning-to-expression",
        "question": "～に関して",
        "answer": "with regard to",
        "answerPoint": "aboutに近い、改まった表現です。"
      },
      {
        "number": 15,
        "format": "fill-in",
        "question": "The flight was delayed □ bad weather.",
        "answer": "due to",
        "answerPoint": "原因を表します。"
      },
      {
        "number": 16,
        "format": "fill-in",
        "question": "□ a problem with the train, we arrived late.",
        "answer": "Owing to",
        "answerPoint": "due toと近い意味で、比較的改まった表現です。"
      },
      {
        "number": 17,
        "format": "fill-in",
        "question": "□ feeling tired, she finished her homework.",
        "answer": "In spite of",
        "answerPoint": "despiteと基本的に同じ意味ですが、3語の表現です。"
      },
      {
        "number": 18,
        "format": "fill-in",
        "question": "We will have the picnic □ the weather.",
        "answer": "regardless of",
        "answerPoint": "条件や結果などを考慮しないことを表します。"
      },
      {
        "number": 19,
        "format": "fill-in",
        "question": "□ English, he is studying French.",
        "answer": "In addition to",
        "answerPoint": "何かに別のものを加えることを表し、後ろに名詞や動名詞が続きます。"
      },
      {
        "number": 20,
        "format": "fill-in",
        "question": "□ a few small mistakes, your report is excellent.",
        "answer": "Apart from",
        "answerPoint": "文脈によって「除外」と「別として」の意味になります。"
      },
      {
        "number": 21,
        "format": "fill-in",
        "question": "□ price, this car is better than the other one.",
        "answer": "In terms of",
        "answerPoint": "価格・能力・時間など、特定の観点から評価するときに使います。"
      },
      {
        "number": 22,
        "format": "fill-in",
        "question": "I am speaking □ all the students.",
        "answer": "on behalf of",
        "answerPoint": "人や集団を代表して行動することを表します。"
      },
      {
        "number": 23,
        "format": "fill-in",
        "question": "Most students voted □ the new school rule.",
        "answer": "in favor of",
        "answerPoint": "提案や考えなどを支持することを表します。"
      },
      {
        "number": 24,
        "format": "fill-in",
        "question": "□ fire, please use the stairs.",
        "answer": "In case of",
        "answerPoint": "ある事態が起きた場合を表します。"
      },
      {
        "number": 25,
        "format": "fill-in",
        "question": "Please arrive ten minutes □ the meeting.",
        "answer": "prior to",
        "answerPoint": "beforeに近い意味で、より改まった表現です。"
      },
      {
        "number": 26,
        "format": "fill-in",
        "question": "□ popular belief, bats are not blind.",
        "answer": "Contrary to",
        "answerPoint": "予想・考え・一般的な見方などと反対であることを表します。"
      },
      {
        "number": 27,
        "format": "fill-in",
        "question": "The event was held □ the school rules.",
        "answer": "in accordance with",
        "answerPoint": "規則・指示・方針などに従うことを表します。"
      },
      {
        "number": 28,
        "format": "fill-in",
        "question": "I have a question □ your report.",
        "answer": "with regard to",
        "answerPoint": "aboutに近い、改まった表現です。"
      },
      {
        "number": 29,
        "format": "meaning-to-expression",
        "question": "基準より高い位置にあり、接触していない状態を表す「～より上に」",
        "answer": "above",
        "answerPoint": "aboveは基準より高い位置を示します。overは上方に加え、覆う・越える意味でも使います。"
      },
      {
        "number": 30,
        "format": "meaning-to-expression",
        "question": "何かを覆うように、またはその上を越えて「～の上に」",
        "answer": "over",
        "answerPoint": "aboveは基準より高い位置を示します。overは上方に加え、覆う・越える意味でも使います。"
      },
      {
        "number": 31,
        "format": "meaning-to-expression",
        "question": "基準より低い位置に（接触・覆いを特に示さず）",
        "answer": "below",
        "answerPoint": "belowは基準より低い位置、underは真下や覆われた位置を表すことが多いです。"
      },
      {
        "number": 32,
        "format": "meaning-to-expression",
        "question": "何かの真下に、または何かに覆われて「～の下に」",
        "answer": "under",
        "answerPoint": "belowは基準より低い位置、underは真下や覆われた位置を表すことが多いです。"
      },
      {
        "number": 33,
        "format": "meaning-to-expression",
        "question": "～の下に（比較的改まった・文学的な表現）",
        "answer": "beneath",
        "answerPoint": "beneathは比較的改まった表現、underneathは覆われて隠れた下側を強調することがあります。どちらもunderと意味が重なります。"
      },
      {
        "number": 34,
        "format": "meaning-to-expression",
        "question": "～の下側に、特に何かに隠れている位置を強調して",
        "answer": "underneath",
        "answerPoint": "beneathは比較的改まった表現、underneathは覆われて隠れた下側を強調することがあります。どちらもunderと意味が重なります。"
      },
      {
        "number": 35,
        "format": "meaning-to-expression",
        "question": "～のすぐ横に、～のそばに",
        "answer": "beside",
        "answerPoint": "besideは場所的に横、besidesは追加を表します。"
      },
      {
        "number": 36,
        "format": "meaning-to-expression",
        "question": "～に加えて、～のほかに",
        "answer": "besides",
        "answerPoint": "besideは場所的に横、besidesは追加を表します。"
      },
      {
        "number": 37,
        "format": "meaning-to-expression",
        "question": "はっきり区別できる2つのものの間に",
        "answer": "between",
        "answerPoint": "betweenは個別に区別できる対象の間、amongは集団やまとまりの中を表します。"
      },
      {
        "number": 38,
        "format": "meaning-to-expression",
        "question": "集団やまとまりの中に、～に囲まれて",
        "answer": "among",
        "answerPoint": "betweenは個別に区別できる対象の間、amongは集団やまとまりの中を表します。"
      },
      {
        "number": 39,
        "format": "meaning-to-expression",
        "question": "反対側へ向かって表面や場所を横切って",
        "answer": "across",
        "answerPoint": "acrossは表面・場所を横切り、throughは内部を通り抜けます。"
      },
      {
        "number": 40,
        "format": "meaning-to-expression",
        "question": "何かの内部を通り抜けて",
        "answer": "through",
        "answerPoint": "acrossは表面・場所を横切り、throughは内部を通り抜けます。"
      },
      {
        "number": 41,
        "format": "meaning-to-expression",
        "question": "ある空間の内部に存在して",
        "answer": "in",
        "answerPoint": "inは位置・状態、intoは外から内側への移動を表します。"
      },
      {
        "number": 42,
        "format": "meaning-to-expression",
        "question": "外から内部へ移動して",
        "answer": "into",
        "answerPoint": "inは位置・状態、intoは外から内側への移動を表します。"
      },
      {
        "number": 43,
        "format": "meaning-to-expression",
        "question": "何かの表面に接触して存在して",
        "answer": "on",
        "answerPoint": "onは接触した状態、ontoは表面への移動を表します。"
      },
      {
        "number": 44,
        "format": "meaning-to-expression",
        "question": "表面に向かって移動し、そこに乗って",
        "answer": "onto",
        "answerPoint": "onは接触した状態、ontoは表面への移動を表します。"
      },
      {
        "number": 45,
        "format": "meaning-to-expression",
        "question": "到着点・行き先を示す「～へ」",
        "answer": "to",
        "answerPoint": "toは目的地・到着点を示すことが多く、towardは方向を示して到着を含意しません。"
      },
      {
        "number": 46,
        "format": "meaning-to-expression",
        "question": "到着するとは限らない方向を示す「～の方へ」",
        "answer": "toward",
        "answerPoint": "toは目的地・到着点を示すことが多く、towardは方向を示して到着を含意しません。"
      },
      {
        "number": 47,
        "format": "meaning-to-expression",
        "question": "受動態で、動作を行った人・行為者を示す「～によって」",
        "answer": "by",
        "answerPoint": "byは行為者や方法、withは具体的な道具を表すことが多いです。"
      },
      {
        "number": 48,
        "format": "meaning-to-expression",
        "question": "動作に使う道具を示す「～を使って」",
        "answer": "with",
        "answerPoint": "byは行為者や方法、withは具体的な道具を表すことが多いです。"
      },
      {
        "number": 49,
        "format": "meaning-to-expression",
        "question": "ある期限までに、遅くとも～までに",
        "answer": "by",
        "answerPoint": "byは期限、untilはその時点までの継続を表します。"
      },
      {
        "number": 50,
        "format": "meaning-to-expression",
        "question": "ある時点まで動作や状態が続く「～まで」",
        "answer": "until",
        "answerPoint": "byは期限、untilはその時点までの継続を表します。"
      },
      {
        "number": 51,
        "format": "meaning-to-expression",
        "question": "3時間など、期間の長さを表す「～の間」",
        "answer": "for",
        "answerPoint": "forは期間の長さ、duringは出来事・特定の期間の最中を表します。"
      },
      {
        "number": 52,
        "format": "meaning-to-expression",
        "question": "映画や会議など、出来事が行われている「～の間に」",
        "answer": "during",
        "answerPoint": "forは期間の長さ、duringは出来事・特定の期間の最中を表します。"
      },
      {
        "number": 53,
        "format": "meaning-to-expression",
        "question": "2020年など、ある時点を起点として「～以来」",
        "answer": "since",
        "answerPoint": "sinceは開始時点、forは継続期間を表します。"
      },
      {
        "number": 54,
        "format": "meaning-to-expression",
        "question": "3年間など、継続している期間を表す「～の間」",
        "answer": "for",
        "answerPoint": "sinceは開始時点、forは継続期間を表します。"
      },
      {
        "number": 55,
        "format": "meaning-to-expression",
        "question": "～のように、～に似て",
        "answer": "like",
        "answerPoint": "likeは類似・比較、asは役割・資格を表します。"
      },
      {
        "number": 56,
        "format": "meaning-to-expression",
        "question": "役割や資格を示す「～として」",
        "answer": "as",
        "answerPoint": "likeは類似・比較、asは役割・資格を表します。"
      },
      {
        "number": 57,
        "format": "meaning-to-expression",
        "question": "あるものを除外して「～を除いて」",
        "answer": "except",
        "answerPoint": "exceptは除外、besidesは追加を表します。"
      },
      {
        "number": 58,
        "format": "meaning-to-expression",
        "question": "あるものを追加して「～に加えて」",
        "answer": "besides",
        "answerPoint": "exceptは除外、besidesは追加を表します。"
      },
      {
        "number": 59,
        "format": "meaning-to-expression",
        "question": "～にもかかわらず（1語の表現）",
        "answer": "despite",
        "answerPoint": "意味は基本的に同じです。指定された語数・形で区別します。"
      },
      {
        "number": 60,
        "format": "meaning-to-expression",
        "question": "～にもかかわらず（3語の表現）",
        "answer": "in spite of",
        "answerPoint": "意味は基本的に同じです。指定された語数・形で区別します。"
      },
      {
        "number": 61,
        "format": "meaning-to-expression",
        "question": "道沿いの目印などを通り過ぎて",
        "answer": "past",
        "answerPoint": "pastは目印や場所を通り過ぎること、beyondは範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 62,
        "format": "meaning-to-expression",
        "question": "山や限界などを越えた向こう側に",
        "answer": "beyond",
        "answerPoint": "pastは目印や場所を通り過ぎること、beyondは範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 63,
        "format": "meaning-to-expression",
        "question": "出来事や期間の最中に",
        "answer": "during",
        "answerPoint": "duringは期間の最中、throughoutは期間全体を通じてを表します。"
      },
      {
        "number": 64,
        "format": "meaning-to-expression",
        "question": "ある期間の最初から最後までずっと",
        "answer": "throughout",
        "answerPoint": "duringは期間の最中、throughoutは期間全体を通じてを表します。"
      },
      {
        "number": 65,
        "format": "fill-in",
        "question": "The village is 500 meters □ sea level.",
        "answer": "above",
        "answerPoint": "aboveは基準より高い位置を示します。overは上方に加え、覆う・越える意味でも使います。"
      },
      {
        "number": 66,
        "format": "fill-in",
        "question": "The boy held an umbrella □ his head.",
        "answer": "over",
        "answerPoint": "aboveは基準より高い位置を示します。overは上方に加え、覆う・越える意味でも使います。"
      },
      {
        "number": 67,
        "format": "fill-in",
        "question": "The temperature fell □ zero last night.",
        "answer": "below",
        "answerPoint": "belowは基準より低い位置、underは真下や覆われた位置を表すことが多いです。"
      },
      {
        "number": 68,
        "format": "fill-in",
        "question": "The cat is sleeping □ the table.",
        "answer": "under",
        "answerPoint": "belowは基準より低い位置、underは真下や覆われた位置を表すことが多いです。"
      },
      {
        "number": 69,
        "format": "fill-in",
        "question": "The roots spread □ the ground.（やや改まった表現）",
        "answer": "beneath",
        "answerPoint": "beneathは比較的改まった表現、underneathは覆われて隠れた下側を強調することがあります。どちらもunderと意味が重なります。"
      },
      {
        "number": 70,
        "format": "fill-in",
        "question": "The child hid □ the blanket so nobody could see him.（覆われている様子を強調）",
        "answer": "underneath",
        "answerPoint": "beneathは比較的改まった表現、underneathは覆われて隠れた下側を強調することがあります。どちらもunderと意味が重なります。"
      },
      {
        "number": 71,
        "format": "fill-in",
        "question": "Please sit □ me.",
        "answer": "beside",
        "answerPoint": "besideは場所的に横、besidesは追加を表します。"
      },
      {
        "number": 72,
        "format": "fill-in",
        "question": "□ English, she studies French.",
        "answer": "Besides",
        "answerPoint": "besideは場所的に横、besidesは追加を表します。"
      },
      {
        "number": 73,
        "format": "fill-in",
        "question": "The post office is □ the bank and the school.",
        "answer": "between",
        "answerPoint": "betweenは個別に区別できる対象の間、amongは集団やまとまりの中を表します。"
      },
      {
        "number": 74,
        "format": "fill-in",
        "question": "The house is hidden □ the trees.",
        "answer": "among",
        "answerPoint": "betweenは個別に区別できる対象の間、amongは集団やまとまりの中を表します。"
      },
      {
        "number": 75,
        "format": "fill-in",
        "question": "We walked □ the bridge to reach the other side.",
        "answer": "across",
        "answerPoint": "acrossは表面・場所を横切り、throughは内部を通り抜けます。"
      },
      {
        "number": 76,
        "format": "fill-in",
        "question": "We walked □ the long tunnel.",
        "answer": "through",
        "answerPoint": "acrossは表面・場所を横切り、throughは内部を通り抜けます。"
      },
      {
        "number": 77,
        "format": "fill-in",
        "question": "The keys are □ the drawer.",
        "answer": "in",
        "answerPoint": "inは位置・状態、intoは外から内側への移動を表します。"
      },
      {
        "number": 78,
        "format": "fill-in",
        "question": "The car crashed □ a wall.",
        "answer": "into",
        "answerPoint": "inは位置・状態、intoは外から内側への移動を表します。"
      },
      {
        "number": 79,
        "format": "fill-in",
        "question": "The book is □ the desk.",
        "answer": "on",
        "answerPoint": "onは接触した状態、ontoは表面への移動を表します。"
      },
      {
        "number": 80,
        "format": "fill-in",
        "question": "The cat jumped from the floor □ the table.",
        "answer": "onto",
        "answerPoint": "onは接触した状態、ontoは表面への移動を表します。"
      },
      {
        "number": 81,
        "format": "fill-in",
        "question": "She sent the letter □ her teacher.",
        "answer": "to",
        "answerPoint": "toは目的地・到着点を示すことが多く、towardは方向を示して到着を含意しません。"
      },
      {
        "number": 82,
        "format": "fill-in",
        "question": "The boy ran □ the gate but stopped before reaching it.",
        "answer": "toward",
        "answerPoint": "toは目的地・到着点を示すことが多く、towardは方向を示して到着を含意しません。"
      },
      {
        "number": 83,
        "format": "fill-in",
        "question": "The picture was painted □ my father.",
        "answer": "by",
        "answerPoint": "byは行為者や方法、withは具体的な道具を表すことが多いです。"
      },
      {
        "number": 84,
        "format": "fill-in",
        "question": "She cut the paper □ a pair of scissors.",
        "answer": "with",
        "answerPoint": "byは行為者や方法、withは具体的な道具を表すことが多いです。"
      },
      {
        "number": 85,
        "format": "fill-in",
        "question": "You must hand in your homework □ Friday.",
        "answer": "by",
        "answerPoint": "byは期限、untilはその時点までの継続を表します。"
      },
      {
        "number": 86,
        "format": "fill-in",
        "question": "The library will stay open □ six.",
        "answer": "until",
        "answerPoint": "byは期限、untilはその時点までの継続を表します。"
      },
      {
        "number": 87,
        "format": "fill-in",
        "question": "We waited □ three hours.",
        "answer": "for",
        "answerPoint": "forは期間の長さ、duringは出来事・特定の期間の最中を表します。"
      },
      {
        "number": 88,
        "format": "fill-in",
        "question": "No one spoke □ the movie.",
        "answer": "during",
        "answerPoint": "forは期間の長さ、duringは出来事・特定の期間の最中を表します。"
      },
      {
        "number": 89,
        "format": "fill-in",
        "question": "I have lived here □ 2020.",
        "answer": "since",
        "answerPoint": "sinceは開始時点、forは継続期間を表します。"
      },
      {
        "number": 90,
        "format": "fill-in",
        "question": "I have lived here □ five years.",
        "answer": "for",
        "answerPoint": "sinceは開始時点、forは継続期間を表します。"
      },
      {
        "number": 91,
        "format": "fill-in",
        "question": "She sings □ a famous singer.",
        "answer": "like",
        "answerPoint": "likeは類似・比較、asは役割・資格を表します。"
      },
      {
        "number": 92,
        "format": "fill-in",
        "question": "She works □ a nurse.",
        "answer": "as",
        "answerPoint": "likeは類似・比較、asは役割・資格を表します。"
      },
      {
        "number": 93,
        "format": "fill-in",
        "question": "Everyone came □ Ken.",
        "answer": "except",
        "answerPoint": "exceptは除外、besidesは追加を表します。"
      },
      {
        "number": 94,
        "format": "fill-in",
        "question": "□ Ken, two other students also came.",
        "answer": "Besides",
        "answerPoint": "exceptは除外、besidesは追加を表します。"
      },
      {
        "number": 95,
        "format": "fill-in",
        "question": "□ the rain, the game continued.（1語）",
        "answer": "Despite",
        "answerPoint": "意味は基本的に同じです。指定された語数・形で区別します。"
      },
      {
        "number": 96,
        "format": "fill-in",
        "question": "□ the rain, the game continued.（3語）",
        "answer": "In spite of",
        "answerPoint": "意味は基本的に同じです。指定された語数・形で区別します。"
      },
      {
        "number": 97,
        "format": "fill-in",
        "question": "Walk □ the bank and turn left at the next corner.",
        "answer": "past",
        "answerPoint": "pastは目印や場所を通り過ぎること、beyondは範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 98,
        "format": "fill-in",
        "question": "The village lies □ the mountains.",
        "answer": "beyond",
        "answerPoint": "pastは目印や場所を通り過ぎること、beyondは範囲や限界を越えた向こう側を表します。"
      },
      {
        "number": 99,
        "format": "fill-in",
        "question": "I fell asleep □ the movie.",
        "answer": "during",
        "answerPoint": "duringは期間の最中、throughoutは期間全体を通じてを表します。"
      },
      {
        "number": 100,
        "format": "fill-in",
        "question": "It rained □ the night, from evening until morning.",
        "answer": "throughout",
        "answerPoint": "duringは期間の最中、throughoutは期間全体を通じてを表します。"
      }
    ],
    "groups": [
      {
        "name": "高校発展の複合前置詞",
        "count": 14
      },
      {
        "name": "前置詞の細かな使い分け",
        "count": 36,
        "note": "18組の比較対象を左右それぞれ数えた表現数です。"
      }
    ],
    "notes": [
      "due to / owing to：どちらも「～が原因で」。owing toは比較的改まった表現。",
      "despite / in spite of：どちらも「～にもかかわらず」。despite ofとはしない。",
      "regardless of：条件や結果などを考慮しないことを表す。",
      "in addition to：何かに別のものを加える。後ろに名詞や動名詞が続く。",
      "apart from：「～を除いて」「～は別として」など文脈で意味が変わる。",
      "in terms of：特定の観点から物事を評価する。",
      "on behalf of：人や集団を代表して行動する。",
      "prior to：beforeに近い、より改まった表現。",
      "in accordance with：規則・指示・方針などに従う。",
      "第5編Bは既習表現の比較・復習であり、新規語彙の追加ではない。"
    ]
  }
];
  root.chapters.push(...additions);
})();
