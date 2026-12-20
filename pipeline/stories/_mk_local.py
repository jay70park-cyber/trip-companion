"""'Local neighbours' sample walks (12/21, Jay): public places from a TV neighbourhood show episode, turned into walks.
Facts come from city / KTO / Gyeonggi sources (listed per stop); the episode is credited as text only — no show name in the
theme, no show images. Village restaurants and private workshops are not stops. Run: python3 pipeline/stories/_mk_local.py
Coordinates: Kakao Map, checked 12/21 (see COORD)."""
from _mk_common import T, kto, stop, write

EP = {"label": "KBS1 〈동네 한 바퀴〉 399회 '함께 나아가다 – 경기도 화성특례시' (2026-12-19 방영) 소개 기사",
      "url": "https://www.specialtimes.co.kr/news/articleView.html?idxno=500068"}
GOLD = {"label": "화성특례시 '화성 황금해안길' 임시 개통 (서울신문, 2026-06-24)",
        "url": "https://m.go.seoul.co.kr/news/2026/06/24/20260624500214"}
GGTO = {"label": "경기관광공사 추천 '경기바다' (뉴시스, 2026-07-28)",
        "url": "https://www.newsis.com/view/NISX20260728_0003726994"}
BAEKMI = {"label": "경기도 〈나의 경기도〉 갯벌 여행지 — 백미리 마을",
          "url": "https://www.gg.go.kr/myggd/vol192/2_2.php"}
BRIDGE = {"label": "화성특례시 고렴산 출렁다리 방문객·해상공원 계획 (한국경제, 2026-12-09)",
          "url": "https://www.hankyung.com/article/2026120900031"}
TUFF = {"label": "전곡항 층상응회암 해상관찰로 (화성시청 공식 블로그 인용 기사, 2025-09-14)",
        "url": "https://www.news-wa.com/amp/travel/tour-korea/2025/09/14/20250914500019"}

# lat, lng — Kakao Map place points (filled from the 12/21 lookup)
COORD = {
    "백미항": (37.1453, 126.6838),
    "백미리어촌체험휴양마을": (37.1424, 126.6866),
    "황금해안길 궁평관광길": (37.1310, 126.6750),
    "궁평해송군락지": (37.1180, 126.6790),
    "궁평리해수욕장": (37.1160, 126.6770),
    "궁평항": (37.1150, 126.6745),
    "전곡항": (37.1866, 126.6520),
    "전곡항 층상응회암": (37.1888, 126.6495),
    "고렴산 수변공원": (37.1897, 126.6480),
    "고렴산 출렁다리": (37.1905, 126.6455),
    "서해랑 케이블카 전곡정류장": (37.1872, 126.6540),
}


def credit(intro):
    """Intro + one line naming the episode (text credit only)."""
    return {l: intro[l] + " " + LOCAL_NOTE[l] for l in intro}


def at(poi, *a, **k):
    lat, lng = COORD[poi]
    return stop(poi, lat, lng, *a, **k)


LOCAL_NOTE = T(
    "Featured in a KBS1 neighbourhood-walk episode on Hwaseong (19 Dec 2026). The walk uses public places only; facts are from the city, KTO and Gyeonggi tourism, with sources at each stop.",
    "KBS1 〈동네 한 바퀴〉 화성 편(2026년 12월 19일 방영)에 소개된 곳 가운데 공공 장소만으로 만든 코스입니다. 사실은 화성시·한국관광공사·경기관광공사 자료로 확인했고 각 지점에 출처를 표시했습니다.",
    "KBS1の町歩き番組の華城編（2026年12月19日放送）で紹介された場所のうち、公共の場所だけで作ったコースです。内容は華城市・韓国観光公社・京畿観光公社の資料で確認し、各地点に出典を示しています。",
    "选自KBS1社区漫步节目华城篇（2026年12月19日播出）介绍的地点，只收录公共场所。内容依据华城市、韩国观光公社和京畿观光公社资料核实，各站注明出处。",
    "選自KBS1社區漫步節目華城篇（2026年12月19日播出）介紹的地點，只收錄公共場所。內容依據華城市、韓國觀光公社和京畿觀光公社資料核實，各站註明出處。")


# ---------------------------------------------------------------- ① 궁평 낙조 길 (황금해안길 3구간)
write({
    "id": "hwaseong_gungpyeong_sunset", "type": "story", "theme": "local", "preview": True, "areas": [],
    "places": ["4059557", "2733830"],  # KTO: 서해안 황금해안길, 궁평해송군락지 (+ 궁평항 after lookup)
    "name": T("Gungpyeong Sunset Walk (Golden Coast Trail, Section 3)", "궁평 낙조 길 (황금해안길 3구간)",
              "宮坪の夕日の道（黄金海岸の道 第3区間）", "宫坪落日之路（黄金海岸路 第3段）", "宮坪落日之路（黃金海岸路 第3段）"),
    "start": {"poi": "백미항", "lat": COORD["백미항"][0], "lng": COORD["백미항"][1],
              "label": T("Baengmi Port", "백미항", "白美港", "白美港", "白美港")},
    "intro": credit(T(
        "Hwaseong's new Golden Coast Trail runs 17 km along the Yellow Sea from Jebudo to Gungpyeong Port, in three sections. This is section 3, the 'Gungpyeong Tourism Road': 7.5 km and about 100 minutes from the fishing village of Baengmi to Gungpyeong Port, over tidal-flat decks and through an old pine wood, timed to end at one of Hwaseong's Eight Views — the Gungpyeong sunset. One way: village buses Hwanggeum-haean 01/02 loop back via Jeongok Port and Jebudo. Check the tide table before walking the coast.",
        "화성 황금해안길은 제부도에서 궁평항까지 서해를 따라 17 km, 세 구간으로 이어지는 새 해안길입니다. 이 코스는 3구간 '궁평관광길'로, 어촌 백미리에서 궁평항까지 7.5 km, 약 100분입니다. 갯벌 위 데크와 오래된 소나무 숲을 지나 화성 8경 '궁평낙조'에서 끝나도록 해 질 무렵에 맞춰 걸으세요. 한 방향 코스이며, 돌아올 때는 전곡항·제부도·궁평항을 도는 마을버스 '황금해안01·02'를 탈 수 있습니다. 해안을 걷기 전 물때를 확인하세요.",
        "華城の黄金海岸の道は、済扶島から宮坪港まで黄海沿いに17 km、3区間続く新しい海岸の道です。このコースは第3区間「宮坪観光の道」で、漁村・白美里から宮坪港まで7.5 km、約100分。干潟の上のデッキと古い松林を抜け、華城八景「宮坪の夕日」で終わるよう、日没に合わせて歩きましょう。片道コースで、帰りは全谷港・済扶島・宮坪港を回る村バス「黄金海岸01・02」が使えます。海岸を歩く前に潮位表を確認してください。",
        "华城黄金海岸路沿黄海从济扶岛延伸到宫坪港，全长17公里，分三段。本路线是第3段“宫坪观光路”：从渔村白美里到宫坪港7.5公里，约100分钟，走过滩涂上的木栈道和古老松林，最好在日落时分抵达华城八景之一“宫坪落日”。单程路线，回程可搭乘环绕全谷港、济扶岛和宫坪港的村巴“黄金海岸01·02”。沿海步行前请查看潮汐表。",
        "華城黃金海岸路沿黃海從濟扶島延伸到宮坪港，全長17公里，分三段。本路線是第3段「宮坪觀光路」：從漁村白美里到宮坪港7.5公里，約100分鐘，走過灘塗上的木棧道和古老松林，最好在日落時分抵達華城八景之一「宮坪落日」。單程路線，回程可搭乘環繞全谷港、濟扶島和宮坪港的村巴「黃金海岸01·02」。沿海步行前請查看潮汐表。")),
    "stops": [
        at("백미리어촌체험휴양마을",
           T("Baengmi-ri Fishing Village", "백미리 어촌마을", "白美里漁村", "白美里渔村", "白美里漁村"),
           T("The name is said to come from 'a hundred tastes' — so many kinds of seafood, all good. Clams fill the tidal flat in summer and oysters in winter, and visitors come to dig them. Once counted among the poorer fishing villages, residents built their own tidal-flat programmes and a village-run seafood restaurant; spring webfoot octopus, autumn prawns and clam noodle soup are the local favourites.",
             "'해산물의 종류가 많고 그 맛이 백미'라는 데서 이름이 왔다고 합니다. 너른 갯벌에 바지락과 굴이 많아 여름엔 바지락 캐기, 겨울엔 굴 따기 체험객이 찾습니다. 한때 가난한 어촌으로 꼽혔지만 주민들이 직접 갯벌 체험과 어촌계 식당을 꾸려 왔습니다. 봄 주꾸미, 가을 대하, 바지락 칼국수가 이 마을의 별미입니다.",
             "「海産物の種類が多く、その味が白眉（百味）」という意味から名づけられたといわれます。広い干潟にアサリやカキが多く、夏はアサリ掘り、冬はカキ採りの体験客が訪れます。かつては貧しい漁村といわれましたが、住民が干潟体験や漁村の食堂を自ら運営してきました。春のイイダコ、秋の大正エビ、アサリのカルグクスが名物です。",
             "据说村名来自“海产种类多、滋味为百味之首”。宽阔的滩涂盛产花蛤和牡蛎，夏天有人来挖花蛤，冬天来采牡蛎。这里曾是较贫困的渔村，村民自己办起了滩涂体验和渔村食堂。春季短蛸、秋季大虾和花蛤刀切面是这里的特色美食。",
             "據說村名來自「海產種類多、滋味為百味之首」。寬闊的灘塗盛產花蛤和牡蠣，夏天有人來挖花蛤，冬天來採牡蠣。這裡曾是較貧困的漁村，村民自己辦起了灘塗體驗和漁村食堂。春季短蛸、秋季大蝦和花蛤刀切麵是這裡的特色美食。"),
           [BAEKMI, kto("백미리갯벌체험장"), EP]),
        at("황금해안길 궁평관광길",
           T("Coastal Deck over the Tidal Flat", "갯벌 위 해안 데크", "干潟の上の海岸デッキ", "滩涂上的海岸木栈道", "灘塗上的海岸木棧道"),
           T("The trail was pieced together so you can walk the whole coast facing the sea: 4.4 km of it is deck built out over the water. In the afternoon you can watch the flat change as the tide turns — one moment you are above mud and crabs, the next above open sea. It opened on 26 June 2026 (temporary opening).",
             "황금해안길은 끊겨 있던 해안을 이어 처음부터 끝까지 바다를 보며 걷도록 만든 길로, 그중 4.4 km가 바다 위 데크입니다. 오후에 걸으면 물때에 따라 갯벌이 드러났다 바다로 바뀌는 모습을 볼 수 있습니다. 2026년 6월 26일 임시 개통했습니다.",
             "途切れていた海岸をつなぎ、最初から最後まで海を見ながら歩けるようにした道で、そのうち4.4 kmは海の上のデッキです。午後に歩くと、潮の満ち引きで干潟が現れたり海に変わったりする様子が見られます。2026年6月26日に仮開通しました。",
             "这条路把原本断开的海岸连接起来，让人全程面朝大海步行，其中4.4公里是架在海上的木栈道。下午来走，可以看到滩涂随潮水露出又被海水淹没。2026年6月26日临时开通。",
             "這條路把原本斷開的海岸連接起來，讓人全程面朝大海步行，其中4.4公里是架在海上的木棧道。下午來走，可以看到灘塗隨潮水露出又被海水淹沒。2026年6月26日臨時開通。"),
           [GOLD], year="2026"),
        at("궁평해송군락지",
           T("Gungpyeong Pine Wood", "궁평 해송 숲", "宮坪のクロマツ林", "宫坪黑松林", "宮坪黑松林"),
           T("More than a thousand black pines, planted around 1800 as a windbreak for the village, now stand so close they shade the sky. A 700 m path runs under them with the smell of pine and salt air together — the section most walkers call the highlight of the whole trail.",
             "1800년 무렵 마을의 바람막이 숲으로 심은 해송 1천여 그루가 하늘을 가릴 만큼 빽빽하게 자랐습니다. 솔향과 바다 내음이 함께 나는 700 m 산책로가 숲 아래로 이어지며, 황금해안길에서 가장 아름다운 구간으로 꼽힙니다.",
             "1800年ごろ村の防風林として植えられたクロマツ1千本余りが、空を覆うほど密に育っています。松の香りと潮の香りが混じる700 mの散策路が林の下に続き、黄金海岸の道でいちばん美しい区間といわれます。",
             "约1800年作为村庄防风林种下的一千多棵黑松，如今茂密得遮天蔽日。林下有700米步道，松香与海风交织，被认为是黄金海岸路最美的一段。",
             "約1800年作為村莊防風林種下的一千多棵黑松，如今茂密得遮天蔽日。林下有700公尺步道，松香與海風交織，被認為是黃金海岸路最美的一段。"),
           [kto("궁평해송군락지"), GGTO], year="c. 1800"),
        at("궁평리해수욕장",
           T("Gungpyeong Beach", "궁평리 해수욕장", "宮坪里海水浴場", "宫坪里海水浴场", "宮坪里海水浴場"),
           T("At low tide about 2 km of tidal flat opens up in front of the pines and becomes an outdoor classroom; at high tide there are only about two hours for swimming. The sand has been wearing away for years, and the city is refilling the beach (work to 2029).",
             "썰물 때면 소나무 숲 앞으로 약 2 km의 갯벌이 드러나 자연학습장이 되고, 밀물 때 하루 2시간 남짓만 해수욕을 할 수 있습니다. 해마다 모래가 깎여 나가 화성시가 2029년까지 백사장을 다시 채우는 공사를 하고 있습니다.",
             "引き潮になると松林の前に約2 kmの干潟が現れて自然学習の場になり、満ち潮のときに1日2時間ほどだけ海水浴ができます。毎年砂が削られるため、華城市が2029年まで砂浜を補う工事をしています。",
             "退潮时，松林前露出约2公里滩涂，成为自然教室；涨潮时每天只有约两小时可以游泳。沙滩多年来不断被侵蚀，华城市正在补沙，工程至2029年。",
             "退潮時，松林前露出約2公里灘塗，成為自然教室；漲潮時每天只有約兩小時可以游泳。沙灘多年來不斷被侵蝕，華城市正在補沙，工程至2029年。"),
           [kto("궁평해송군락지"), BRIDGE]),
        at("궁평항",
           T("Gungpyeong Port and Sunset", "궁평항과 궁평낙조", "宮坪港と宮坪の夕日", "宫坪港与宫坪落日", "宮坪港與宮坪落日"),
           T("A national fishing port since 2008, with a seafood market and food stalls by the car park. Walk out along the breakwater to the Gungpyeongnu pavilion for the sunset — 'Gungpyeong Nakjo' is No. 4 of Hwaseong's Eight Views. In mid-winter the sun sets around 17:30–17:45; arrive 30–60 minutes early.",
             "2008년 국가어항으로 지정된 항구로, 수산물 직판장과 주차장 옆 먹거리 노점이 있습니다. 방파제 끝 정자 궁평루에서 보는 해넘이 '궁평낙조'는 화성 8경 중 제4경입니다. 한겨울에는 17시 30~45분 무렵 해가 지니 30분~1시간 일찍 도착하세요.",
             "2008年に国家漁港に指定された港で、水産物直売所と駐車場横の屋台があります。防波堤の先のあずまや「宮坪楼」から見る夕日「宮坪落照」は華城八景の第4景です。真冬は17時30〜45分ごろ日が沈むので、30分〜1時間前に着きましょう。",
             "2008年被指定为国家渔港，有水产直销市场，停车场旁有小吃摊。走到防波堤尽头的宫坪楼看日落，“宫坪落照”是华城八景第四景。隆冬约17:30–17:45日落，请提前30分钟至1小时到达。",
             "2008年被指定為國家漁港，有水產直銷市場，停車場旁有小吃攤。走到防波堤盡頭的宮坪樓看日落，「宮坪落照」是華城八景第四景。隆冬約17:30–17:45日落，請提前30分鐘至1小時到達。"),
           [kto("궁평항"), EP], year="2008"),
    ],
})

# ---------------------------------------------------------------- ② 전곡항 출렁다리 길
write({
    "id": "hwaseong_jeongok_bridge", "type": "story", "theme": "local", "preview": True, "areas": [],
    "places": ["4059517"],  # KTO: 고렴산 수변공원 (+ 전곡항 after lookup)
    "name": T("Jeongok Port: Rock Cliffs and the New Suspension Bridge", "전곡항 층상응회암과 고렴산 출렁다리",
              "全谷港：層状凝灰岩と高簾山の吊り橋", "全谷港：层状凝灰岩与高帘山吊桥", "全谷港：層狀凝灰岩與高簾山吊橋"),
    "start": {"poi": "전곡항", "lat": COORD["전곡항"][0], "lng": COORD["전곡항"][1],
              "label": T("Jeongok Port", "전곡항", "全谷港", "全谷港", "全谷港")},
    "intro": credit(T(
        "A short walk around Jeongok, Hwaseong's yacht harbour: a sea-level deck under 100-million-year-old rock, a wooded lookout, and a 250 m suspension bridge that opened in November 2026. Gorryeomsan was an island until the Sihwa seawall joined it to land. All free. The bridge is in a temporary opening — more of the sea park opens in January and April 2027, so details may change.",
        "화성의 요트 항구 전곡항을 한 바퀴 도는 짧은 산책입니다. 1억 년 된 바위 아래 바다 데크, 숲속 전망대, 2026년 11월 문을 연 250 m 출렁다리를 차례로 지납니다. 고렴산은 원래 섬이었지만 시화호 방조제가 생기며 육지와 이어졌습니다. 모두 무료입니다. 출렁다리는 임시 개통 중이며 2027년 1월·4월에 해상공원이 더 열릴 예정이라 이용 정보가 바뀔 수 있습니다.",
        "華城のヨット港・全谷港を一周する短い散歩です。1億年前の岩の下を通る海のデッキ、森の展望台、2026年11月に開いた250 mの吊り橋を順にめぐります。高簾山はもとは島でしたが、始華湖の防潮堤で陸とつながりました。すべて無料。吊り橋は仮開通中で、2027年1月・4月に海上公園がさらに開く予定のため、利用情報が変わることがあります。",
        "环绕华城游艇港全谷港的短程散步：经过1亿年岩壁下的海上木栈道、林间观景台，以及2026年11月开放的250米吊桥。高帘山原本是岛，始华湖防潮堤建成后与陆地相连。全部免费。吊桥目前临时开放，海上公园将于2027年1月和4月陆续开放，信息可能变动。",
        "環繞華城遊艇港全谷港的短程散步：經過1億年岩壁下的海上木棧道、林間觀景台，以及2026年11月開放的250公尺吊橋。高簾山原本是島，始華湖防潮堤建成後與陸地相連。全部免費。吊橋目前臨時開放，海上公園將於2027年1月和4月陸續開放，資訊可能變動。")),
    "stops": [
        at("전곡항",
           T("Jeongok Marina", "전곡항 마리나", "全谷港マリーナ", "全谷港游艇码头", "全谷港遊艇碼頭"),
           T("Rows of yachts and motorboats make this one of Korea's main leisure harbours; the free lookout in the marina clubhouse shows the whole port. Sunset sailing trips leave from here, and in May the Hwaseong boat festival fills the quay.",
             "요트와 모터보트가 줄지어 선 국내 대표 레저 항구로, 마리나 클럽하우스 전망대(무료)에 오르면 항구 전체가 한눈에 보입니다. 해 질 녘 요트 체험이 이곳에서 출발하고, 5월에는 화성 뱃놀이 축제가 열립니다.",
             "ヨットやモーターボートが並ぶ韓国を代表するレジャー港で、マリーナのクラブハウス展望台（無料）に上ると港全体が見渡せます。夕暮れのヨット体験がここから出航し、5月には華城船遊び祭りが開かれます。",
             "游艇和摩托艇成排停泊，是韩国代表性的休闲港口。登上游艇会所观景台（免费）可俯瞰整个港口。傍晚游艇体验从这里出发，5月举行华城船游节。",
             "遊艇和摩托艇成排停泊，是韓國代表性的休閒港口。登上遊艇會所觀景台（免費）可俯瞰整個港口。傍晚遊艇體驗從這裡出發，5月舉行華城船遊節。"),
           [kto("전곡항"), EP]),
        at("전곡항 층상응회암",
           T("Layered Tuff Sea Deck", "층상응회암 해상관찰로", "層状凝灰岩の海上観察路", "层状凝灰岩海上观察步道", "層狀凝灰岩海上觀察步道"),
           T("A 531 m deck at the foot of the cliffs, opened in May 2025. The stripes in the rock are layers of volcanic ash laid down about 100 million years ago and then faulted — part of Hwaseong's national geopark. Waves reach the base of the cliff at high tide.",
             "절벽 아래를 따라 2025년 5월 문을 연 531 m 데크길입니다. 바위의 줄무늬는 약 1억 년 전 화산재가 켜켜이 쌓였다가 단층으로 어긋난 흔적으로, 국가지질공원 명소입니다. 밀물 때는 파도가 절벽 바로 아래까지 들어옵니다.",
             "崖の下に沿って2025年5月に開いた531 mのデッキの道です。岩の縞模様は約1億年前に火山灰が幾重にも積もり、断層でずれた跡で、国家ジオパークの見どころです。満ち潮のときは波が崖のすぐ下まで来ます。",
             "沿着悬崖脚下、2025年5月开放的531米木栈道。岩石上的条纹是约1亿年前火山灰层层堆积后被断层错开的痕迹，属国家地质公园景点。涨潮时海浪直抵崖下。",
             "沿著懸崖腳下、2025年5月開放的531公尺木棧道。岩石上的條紋是約1億年前火山灰層層堆積後被斷層錯開的痕跡，屬國家地質公園景點。漲潮時海浪直抵崖下。"),
           [TUFF, EP], year="2025"),
        at("고렴산 수변공원",
           T("Gorryeomsan Lookout", "고렴산 수변공원 전망대", "高簾山水辺公園の展望台", "高帘山水边公园观景台", "高簾山水邊公園觀景台"),
           T("Five minutes up a wooded path to a lookout about 20 m above the sea: yachts in the harbour below and the cable car crossing to Jebudo. A quiet place for the sunset.",
             "숲길을 5분쯤 오르면 해발 약 20 m 산 정상 전망대에 닿습니다. 항구에 정박한 요트와 제부도로 건너가는 케이블카가 한눈에 보이고, 해 질 녘 조용히 노을을 보기 좋은 곳입니다.",
             "森の道を5分ほど上ると、海抜約20 mの山頂展望台に着きます。港に停泊したヨットと済扶島へ渡るケーブルカーが一望でき、夕暮れに静かに夕日を眺めるのにぴったりです。",
             "沿林间小路上行约5分钟，到达海拔约20米的山顶观景台，可俯瞰港内游艇和驶向济扶岛的缆车，是安静看日落的好地方。",
             "沿林間小路上行約5分鐘，到達海拔約20公尺的山頂觀景台，可俯瞰港內遊艇和駛向濟扶島的纜車，是安靜看日落的好地方。"),
           [kto("고렴산 수변공원")]),
        at("고렴산 출렁다리",
           T("Gorryeomsan Suspension Bridge", "고렴산 출렁다리", "高簾山の吊り橋", "高帘山吊桥", "高簾山吊橋"),
           T("250 m long and 2 m wide, with the sea right below your feet. It opened on 2 November 2026 and had over 26,000 visitors in its first five weeks — weekends are busy. A second, 270 m bridge to Angoryeom Island is due in January 2027, and the whole sea park in April 2027.",
             "길이 250 m, 폭 2 m로 발아래 바다를 내려다보며 건넙니다. 2026년 11월 2일 임시 개통해 5주 만에 2만 6천 명이 다녀갔을 만큼 주말에 붐빕니다. 2027년 1월 안고렴섬으로 이어지는 270 m 다리가 추가로 열리고, 4월 해상공원 전체가 정식 개장할 예정입니다.",
             "長さ250 m、幅2 mで、足元の海を見下ろしながら渡ります。2026年11月2日に仮開通し、5週間で2万6千人が訪れたほど週末は混みます。2027年1月に安高簾島へ続く270 mの橋が加わり、4月に海上公園全体が正式オープンの予定です。",
             "长250米、宽2米，脚下就是大海。2026年11月2日临时开放，五周内游客超过2.6万人，周末人多。2027年1月将再开通通往安高帘岛的270米桥，4月海上公园全面开放。",
             "長250公尺、寬2公尺，腳下就是大海。2026年11月2日臨時開放，五週內遊客超過2.6萬人，週末人多。2027年1月將再開通通往安高簾島的270公尺橋，4月海上公園全面開放。"),
           [BRIDGE, EP], year="2026"),
        at("서해랑 케이블카 전곡정류장",
           T("Seohaerang Cable Car (to Jebudo)", "서해랑 제부도 해상케이블카", "西海廊・済扶島海上ケーブルカー", "西海廊济扶岛海上缆车", "西海廊濟扶島海上纜車"),
           T("Back at the end of the harbour, the cable car crosses 2.12 km of sea to Jebudo in about ten minutes (paid). Or walk on along the Golden Coast Trail, section 1, which starts on Jebudo — check the tide table first.",
             "항구 끝에서 출발하는 케이블카는 약 10분 동안 바다 위 2.12 km를 건너 제부도로 갑니다(유료). 제부도에서 시작하는 황금해안길 1구간으로 이어 걸을 수도 있지만, 먼저 물때를 확인하세요.",
             "港の端から出るケーブルカーは約10分で海の上2.12 kmを渡り済扶島へ（有料）。済扶島から始まる黄金海岸の道・第1区間に続けて歩くこともできますが、まず潮位表を確認してください。",
             "从港口尽头出发的缆车约10分钟跨海2.12公里到达济扶岛（收费）。也可以接着走从济扶岛开始的黄金海岸路第1段，但请先查看潮汐表。",
             "從港口盡頭出發的纜車約10分鐘跨海2.12公里到達濟扶島（收費）。也可以接著走從濟扶島開始的黃金海岸路第1段，但請先查看潮汐表。"),
           [kto("서해랑 제부도 해상케이블카"), GOLD]),
    ],
})
