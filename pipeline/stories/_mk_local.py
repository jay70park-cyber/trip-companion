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

# lat, lng — Kakao Map place points, looked up 12/21 via diag (placeholders were up to ~1 km off)
COORD = {
    "백미항": (37.14330, 126.67899),
    "백미리어촌체험휴양마을": (37.14346, 126.68014),
    "황금해안길 궁평관광길": (37.14066, 126.67950),
    "궁평해송군락지": (37.12912, 126.68237),
    "궁평리해수욕장": (37.12098, 126.68494),
    "궁평항": (37.11541, 126.68072),
    "전곡항": (37.18547, 126.65109),
    "고렴산 수변공원": (37.18344, 126.65094),
    "고렴산 출렁다리": (37.18284, 126.65256),
    "서해랑 케이블카 전곡정류장": (37.18391, 126.65009),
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
    "places": ["4059557", "2733830", "2514454", "2863634", "1932009", "129410"],  # KTO: 황금해안길, 해송군락지, 궁평항, 궁평항광장, 궁평리 해수욕장, 백미리마을
    "name": T("Gungpyeong Sunset Walk (Golden Coast Trail, Section 3)", "궁평 낙조 길 (황금해안길 3구간)",
              "宮坪の夕日の道（黄金海岸の道 第3区間）", "宫坪落日之路（黄金海岸路 第3段）", "宮坪落日之路（黃金海岸路 第3段）"),
    "start": {"poi": "백미항", "lat": COORD["백미항"][0], "lng": COORD["백미항"][1],
              "label": T("Baengmi Port", "백미항", "白美港", "白美港", "白美港")},
    "intro": credit(T(
        "Hwaseong's new Golden Coast Trail runs 17 km along the Yellow Sea from Jebudo to Gungpyeong Port, in three sections. This is section 3, the 'Gungpyeong Tourism Road': 7.5 km and about 100 minutes from the fishing village of Baengmi to Gungpyeong Port, over tidal-flat decks and through an old pine wood, timed to end at one of Hwaseong's Eight Views — the Gungpyeong sunset. The map line joins the stops by the shortest path; follow the trail signs along the coastal decks for the full 7.5 km. One way: village buses Hwanggeum-haean 01/02 loop back via Jeongok Port and Jebudo. Check the tide table before walking the coast.",
        "화성 황금해안길은 제부도에서 궁평항까지 서해를 따라 17 km, 세 구간으로 이어지는 새 해안길입니다. 이 코스는 3구간 '궁평관광길'로, 어촌 백미리에서 궁평항까지 7.5 km, 약 100분입니다. 갯벌 위 데크와 오래된 소나무 숲을 지나 화성 8경 '궁평낙조'에서 끝나도록 해 질 무렵에 맞춰 걸으세요. 지도의 선은 지점 사이 가장 짧은 길이라 실제 해안길(7.5 km)은 더 깁니다. 해안 데크의 황금해안길 표지를 따라 걸으세요. 한 방향 코스이며, 돌아올 때는 전곡항·제부도·궁평항을 도는 마을버스 '황금해안01·02'를 탈 수 있습니다. 해안을 걷기 전 물때를 확인하세요.",
        "華城の黄金海岸の道は、済扶島から宮坪港まで黄海沿いに17 km、3区間続く新しい海岸の道です。このコースは第3区間「宮坪観光の道」で、漁村・白美里から宮坪港まで7.5 km、約100分。干潟の上のデッキと古い松林を抜け、華城八景「宮坪の夕日」で終わるよう、日没に合わせて歩きましょう。地図の線は地点間の最短の道なので、実際の海岸の道（7.5 km）はもっと長くなります。海岸デッキの黄金海岸の道の標識に従って歩きましょう。片道コースで、帰りは全谷港・済扶島・宮坪港を回る村バス「黄金海岸01・02」が使えます。海岸を歩く前に潮位表を確認してください。",
        "华城黄金海岸路沿黄海从济扶岛延伸到宫坪港，全长17公里，分三段。本路线是第3段“宫坪观光路”：从渔村白美里到宫坪港7.5公里，约100分钟，走过滩涂上的木栈道和古老松林，最好在日落时分抵达华城八景之一“宫坪落日”。地图上的线是各站之间的最短路径，实际海岸路（7.5公里）更长，请沿海岸木栈道上的黄金海岸路指示牌行走。单程路线，回程可搭乘环绕全谷港、济扶岛和宫坪港的村巴“黄金海岸01·02”。沿海步行前请查看潮汐表。",
        "華城黃金海岸路沿黃海從濟扶島延伸到宮坪港，全長17公里，分三段。本路線是第3段「宮坪觀光路」：從漁村白美里到宮坪港7.5公里，約100分鐘，走過灘塗上的木棧道和古老松林，最好在日落時分抵達華城八景之一「宮坪落日」。地圖上的線是各站之間的最短路徑，實際海岸路（7.5公里）更長，請沿海岸木棧道上的黃金海岸路指示牌行走。單程路線，回程可搭乘環繞全谷港、濟扶島和宮坪港的村巴「黃金海岸01·02」。沿海步行前請查看潮汐表。")),
    "stops": [
        at("백미리어촌체험휴양마을",
           T("Baengmi-ri Fishing Village", "백미리 어촌마을", "白美里漁村", "白美里渔村", "白美里漁村"),
           T("Nicknamed 'the village of a hundred tastes' for the many kinds of seafood landed here: webfoot octopus in spring, small octopus in summer, prawns in autumn. Families come to dig clams on the wide tidal flat. Residents run the experience programmes and a village seafood restaurant together — the story of turning hard times into a shared living is what the TV episode followed.",
             "봄 주꾸미, 여름 밀국낙지, 가을 대하까지 해산물이 많고 맛도 다양해 '백 가지 맛이 있는 마을'로 불립니다. 너른 갯벌에서 바지락 캐기 체험을 할 수 있습니다. 주민들이 함께 체험 프로그램과 어촌계 식당을 꾸려 가며 위기를 기회로 바꾼 이야기가 방송에 소개됐습니다.",
             "春のイイダコ、夏の手長ダコ、秋の大正エビと海産物が多く、味もさまざまなことから「百の味がある村」と呼ばれます。広い干潟でアサリ掘り体験ができます。住民が一緒に体験プログラムと漁村の食堂を運営し、危機を好機に変えた物語が番組で紹介されました。",
             "春季短蛸、夏季小章鱼、秋季大虾，海产丰富、滋味多样，被称为“百味之村”。可以在宽阔的滩涂体验挖花蛤。村民共同经营体验项目和渔村食堂，化危机为转机的故事在节目中有介绍。",
             "春季短蛸、夏季小章魚、秋季大蝦，海產豐富、滋味多樣，被稱為「百味之村」。可以在寬闊的灘塗體驗挖花蛤。村民共同經營體驗項目和漁村食堂，化危機為轉機的故事在節目中有介紹。"),
           [kto("백미리어촌체험휴양마을"), BAEKMI, EP]),
        at("황금해안길 궁평관광길",
           T("Coastal Deck over the Tidal Flat", "갯벌 위 해안 데크", "干潟の上の海岸デッキ", "滩涂上的海岸木栈道", "灘塗上的海岸木棧道"),
           T("The trail links stretches of coast that used to be cut off, so you can walk with the sea beside you the whole way, much of it on decks built out over the water. In the afternoon you can watch the flat change as the tide turns. It opened (temporarily) in June 2026.",
             "끊겨 있던 해안을 이어 처음부터 끝까지 바다를 곁에 두고 걷도록 만든 길로, 상당 부분이 바다 위 데크입니다. 오후에 걸으면 물때에 따라 갯벌이 드러났다 바다로 바뀌는 모습을 볼 수 있습니다. 2026년 6월 임시 개통했습니다.",
             "途切れていた海岸をつなぎ、最初から最後まで海をそばに歩けるようにした道で、多くは海の上のデッキです。午後に歩くと、潮の満ち引きで干潟が現れたり海に変わったりする様子が見られます。2026年6月に仮開通しました。",
             "这条路把原本断开的海岸连起来，让人全程伴海而行，很多路段是架在海上的木栈道。下午来走，可以看到滩涂随潮水露出又被海水淹没。2026年6月临时开通。",
             "這條路把原本斷開的海岸連起來，讓人全程伴海而行，很多路段是架在海上的木棧道。下午來走，可以看到灘塗隨潮水露出又被海水淹沒。2026年6月臨時開通。"),
           [kto("화성 황금해안길"), GOLD], year="2026"),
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
           T("A 2 km sandy beach backed by the old pine wood. At low tide about 2 km of tidal flat opens up for mudflat walks and fishing; at high tide there are two hours or more for swimming. Paths run along the shore both to the port and back to the pines.",
             "길이 2 km의 아담한 백사장 바로 뒤로 100년 넘은 곰솔 숲이 있습니다. 썰물 때는 약 2 km의 갯벌이 드러나 갯벌 체험과 낚시를 할 수 있고, 밀물 때는 하루 2시간 이상 해수욕을 할 수 있습니다. 해변을 따라 궁평항과 해송 숲 양쪽으로 산책로가 이어집니다.",
             "長さ2 kmの砂浜のすぐ後ろに、樹齢100年を超えるクロマツの林があります。引き潮のときは約2 kmの干潟が現れて干潟体験や釣りができ、満ち潮のときは1日2時間以上海水浴ができます。浜に沿って宮坪港と松林の両方向に散策路が続きます。",
             "2公里长的沙滩紧靠百年以上的黑松林。退潮时露出约2公里滩涂，可体验赶海和钓鱼；涨潮时每天可游泳两小时以上。沿海滩有步道通往宫坪港和松林两侧。",
             "2公里長的沙灘緊靠百年以上的黑松林。退潮時露出約2公里灘塗，可體驗趕海和釣魚；漲潮時每天可游泳兩小時以上。沿海灘有步道通往宮坪港和松林兩側。"),
           [kto("궁평리 해수욕장")]),
        at("궁평항",
           T("Gungpyeong Port and Sunset", "궁평항과 궁평낙조", "宮坪港と宮坪の夕日", "宫坪港与宫坪落日", "宮坪港與宮坪落日"),
           T("A national fishing port since 2008, with a seafood market and food stalls by the car park. Walk out along the breakwater to the Gungpyeongnu pavilion for the sunset — 'Gungpyeong Nakjo' is No. 4 of Hwaseong's Eight Views. In mid-winter the sun sets around 17:30–17:45; arrive 30–60 minutes early.",
             "2008년 국가어항으로 지정된 항구로, 수산물 직판장과 주차장 옆 먹거리 노점이 있습니다. 방파제 끝 정자 궁평루에서 보는 해넘이 '궁평낙조'는 화성 8경 중 제4경입니다. 한겨울에는 17시 30~45분 무렵 해가 지니 30분~1시간 일찍 도착하세요.",
             "2008年に国家漁港に指定された港で、水産物直売所と駐車場横の屋台があります。防波堤の先のあずまや「宮坪楼」から見る夕日「宮坪落照」は華城八景の第4景です。真冬は17時30〜45分ごろ日が沈むので、30分〜1時間前に着きましょう。",
             "2008年被指定为国家渔港，有水产直销市场，停车场旁有小吃摊。走到防波堤尽头的宫坪楼看日落，“宫坪落照”是华城八景第四景。隆冬约17:30–17:45日落，请提前30分钟至1小时到达。",
             "2008年被指定為國家漁港，有水產直銷市場，停車場旁有小吃攤。走到防波堤盡頭的宮坪樓看日落，「宮坪落照」是華城八景第四景。隆冬約17:30–17:45日落，請提前30分鐘至1小時到達。"),
           [kto("궁평항"), EP], year="2008", snapM=60),
    ],
})

# ---------------------------------------------------------------- ② 전곡항 출렁다리 길
write({
    "id": "hwaseong_jeongok_bridge", "type": "story", "theme": "local", "preview": True, "areas": [],
    # 12/23: dates the weekly check (pipeline/monitor.mjs) reminds us to look again
    "recheck": [
        {"date": "2027-01-20", "note": {"ko": "안고렴섬 해상공원·출렁다리 1월 개통 여부 확인 → 소개 문장(임시 개통·1월/4월 예정) 고치기", "en": "January opening of the sea park / bridge: update the intro"},
         "url": "https://www.hscity.go.kr"},
        {"date": "2027-04-20", "note": {"ko": "해상공원 4월 추가 개장 확인 → 소개 문장과 지점 갱신", "en": "April opening of the rest of the sea park: update intro and stops"}}
    ],
    "places": ["4059517", "2514428", "4152188", "2945376"],  # KTO: 고렴산 수변공원, 전곡항, 마리나클럽하우스, 서해랑 케이블카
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
           T("Korea's first 'leisure fishing port', with the largest yacht moorings on the west coast. The seawall next door keeps the water over 3 m deep, so boats come and go at any tide, 24 hours a day. Yacht-tour companies in the marina clubhouse run sailing trips, and the Hwaseong boat festival fills the quay in late May–early June.",
             "전국 최초로 레저어항 시범지역에 선정된 항구로, 서해안에서 가장 큰 요트 정박지가 있습니다. 바로 옆 방조제 덕분에 수심이 3 m 이상 유지돼 물때와 관계없이 24시간 배가 드나듭니다. 마리나 클럽하우스의 요트 업체들이 요트 투어를 운영하고, 5월 말~6월 초에는 화성 뱃놀이 축제가 열립니다.",
             "全国で初めてレジャー漁港のモデル地区に選ばれた港で、西海岸最大のヨット係留地があります。すぐ横の防潮堤のおかげで水深3 m以上が保たれ、潮に関係なく24時間船が出入りします。マリーナのクラブハウスに入るヨット会社がヨットツアーを運営し、5月末〜6月初めには華城船遊び祭りが開かれます。",
             "韩国首个休闲渔港示范区，拥有西海岸最大的游艇停泊地。旁边的防潮堤使水深保持3米以上，船只不论潮汐24小时进出。游艇会所里的游艇公司提供游艇游览，5月底至6月初举行华城船游节。",
             "韓國首個休閒漁港示範區，擁有西海岸最大的遊艇停泊地。旁邊的防潮堤使水深保持3公尺以上，船隻不論潮汐24小時進出。遊艇會所裡的遊艇公司提供遊艇遊覽，5月底至6月初舉行華城船遊節。"),
           [kto("전곡항"), kto("전곡항마리나클럽하우스"), EP]),
        at("서해랑 케이블카 전곡정류장",
           T("Seohaerang Cable Car (to Jebudo)", "서해랑 제부도 해상케이블카", "西海廊・済扶島海上ケーブルカー", "西海廊济扶岛海上缆车", "西海廊濟扶島海上纜車"),
           T("At the south end of the harbour, Korea's longest sea cable car crosses 2.12 km of sea and tidal flat to Jebudo (paid) — best at sunset. Jebudo is also where the Golden Coast Trail starts; check the tide table before walking its first section.",
             "항구 남쪽 끝에서 국내 최장 해상 케이블카가 바다와 갯벌 위 2.12 km를 건너 제부도로 갑니다(유료). 해 질 녘이 가장 아름답습니다. 제부도는 황금해안길이 시작되는 곳이기도 하니, 1구간을 걸으려면 먼저 물때를 확인하세요.",
             "港の南端から、国内最長の海上ケーブルカーが海と干潟の上2.12 kmを渡って済扶島へ（有料）。夕暮れがいちばん美しい時間です。済扶島は黄金海岸の道の出発点でもあるので、第1区間を歩くならまず潮位表を確認してください。",
             "在港口南端，韩国最长的海上缆车跨越2.12公里海面和滩涂通往济扶岛（收费），日落时最美。济扶岛也是黄金海岸路的起点，若要走第1段，请先查看潮汐表。",
             "在港口南端，韓國最長的海上纜車跨越2.12公里海面和灘塗通往濟扶島（收費），日落時最美。濟扶島也是黃金海岸路的起點，若要走第1段，請先查看潮汐表。"),
           [kto("서해랑 제부도 해상케이블카"), GOLD]),
        at("고렴산 수변공원",
           T("Gorryeomsan: Tuff Cliffs and Lookout", "고렴산 층상응회암과 전망대", "高簾山：層状凝灰岩と展望台", "高帘山：层状凝灰岩与观景台", "高簾山：層狀凝灰岩與觀景台"),
           T("Gorryeomsan was an island until the seawall joined it to land. Along its shore a 531 m sea deck (opened May 2025) runs under striped cliffs — layers of volcanic ash laid down about 100 million years ago and then faulted, a national geopark site. A wooded path climbs five minutes to a lookout about 20 m above the sea, with the yachts below and the cable car crossing to Jebudo.",
             "고렴산은 원래 섬이었지만 방조제가 생기며 육지와 이어졌습니다. 해안을 따라 2025년 5월 문을 연 531 m 해상관찰로가 줄무늬 절벽 아래로 이어집니다. 약 1억 년 전 화산재가 켜켜이 쌓였다가 단층으로 어긋난 층상응회암으로, 국가지질공원 명소입니다. 숲길을 5분쯤 오르면 해발 약 20 m 전망대에서 항구의 요트와 제부도로 건너가는 케이블카가 한눈에 보입니다.",
             "高簾山はもとは島でしたが、防潮堤で陸とつながりました。海岸に沿って2025年5月に開いた531 mの海上観察路が、縞模様の崖の下に続きます。約1億年前に火山灰が幾重にも積もり、断層でずれた層状凝灰岩で、国家ジオパークの見どころです。森の道を5分ほど上ると、海抜約20 mの展望台から港のヨットと済扶島へ渡るケーブルカーが一望できます。",
             "高帘山原本是岛，防潮堤建成后与陆地相连。沿岸有2025年5月开放的531米海上观察步道，从条纹岩壁下经过——这是约1亿年前火山灰层层堆积后被断层错开的层状凝灰岩，属国家地质公园景点。沿林间小路上行约5分钟，到达海拔约20米的观景台，可俯瞰港内游艇和驶向济扶岛的缆车。",
             "高簾山原本是島，防潮堤建成後與陸地相連。沿岸有2025年5月開放的531公尺海上觀察步道，從條紋岩壁下經過——這是約1億年前火山灰層層堆積後被斷層錯開的層狀凝灰岩，屬國家地質公園景點。沿林間小路上行約5分鐘，到達海拔約20公尺的觀景台，可俯瞰港內遊艇和駛向濟扶島的纜車。"),
           [kto("고렴산 수변공원"), TUFF, EP], snapM=15),
        at("고렴산 출렁다리",
           T("Gorryeomsan Suspension Bridge", "고렴산 출렁다리", "高簾山の吊り橋", "高帘山吊桥", "高簾山吊橋"),
           T("250 m long and 2 m wide, with the sea right below your feet. It opened on 2 November 2026 and had over 26,000 visitors in its first five weeks — weekends are busy. A second, 270 m bridge to Angoryeom Island is due in January 2027, and the whole sea park in April 2027.",
             "길이 250 m, 폭 2 m로 발아래 바다를 내려다보며 건넙니다. 2026년 11월 2일 임시 개통해 5주 만에 2만 6천 명이 다녀갔을 만큼 주말에 붐빕니다. 2027년 1월 안고렴섬으로 이어지는 270 m 다리가 추가로 열리고, 4월 해상공원 전체가 정식 개장할 예정입니다.",
             "長さ250 m、幅2 mで、足元の海を見下ろしながら渡ります。2026年11月2日に仮開通し、5週間で2万6千人が訪れたほど週末は混みます。2027年1月に安高簾島へ続く270 mの橋が加わり、4月に海上公園全体が正式オープンの予定です。",
             "长250米、宽2米，脚下就是大海。2026年11月2日临时开放，五周内游客超过2.6万人，周末人多。2027年1月将再开通通往安高帘岛的270米桥，4月海上公园全面开放。",
             "長250公尺、寬2公尺，腳下就是大海。2026年11月2日臨時開放，五週內遊客超過2.6萬人，週末人多。2027年1月將再開通通往安高簾島的270公尺橋，4月海上公園全面開放。"),
           [BRIDGE, EP], year="2026", snapM=15),
    ],
})


# ============================================================== 12/22: episode neighbours + more episodes
def ep_note(n, area, date):
    """One-line text credit for an episode (no show logo, no images)."""
    return T(
        f"Featured in KBS1's neighbourhood-walk show (ep. {n}, {area['en']}, {date['en']}). The walk uses public places only; facts are from official and tourism sources, listed at each stop.",
        f"KBS1 〈동네 한 바퀴〉 {n}회 {area['ko']} 편({date['ko']} 방영)에 소개된 곳 가운데 공공 장소만으로 만든 코스입니다. 사실은 공식·관광 자료로 확인했고 각 지점에 출처를 표시했습니다.",
        f"KBS1の町歩き番組（第{n}回・{area['ja']}編、{date['ja']}放送）で紹介された場所のうち、公共の場所だけで作ったコースです。内容は公式・観光資料で確認し、各地点に出典を示しています。",
        f"选自KBS1社区漫步节目第{n}期（{area['zhs']}篇，{date['zh']}播出）介绍的地点，只收录公共场所。内容依据官方与旅游资料核实，各站注明出处。",
        f"選自KBS1社區漫步節目第{n}集（{area['zht']}篇，{date['zh']}播出）介紹的地點，只收錄公共場所。內容依據官方與旅遊資料核實，各站註明出處。")


def with_note(intro, note):
    return {l: intro[l] + " " + note[l] for l in intro}


import json, os
HERE = os.path.dirname(os.path.abspath(__file__))


def add_neighbours(cid, nbs):
    """Re-open a course JSON written above and attach the episode neighbours."""
    p = os.path.join(HERE, cid + ".json")
    d = json.load(open(p, encoding="utf-8"))
    d["neighbours"] = nbs
    open(p, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")


BLOG_HS = {"label": "방송 매장 정리 (블로그, 2026-12-20) — 상호는 방송 공식 자료가 아닌 블로그 기준",
           "url": "https://todays-korea.com/%EB%8F%99%EB%84%A4%ED%95%9C%EB%B0%94%ED%80%B4-%ED%99%94%EC%84%B1-%EB%8F%88%EA%B9%8C%EC%8A%A4-%ED%95%9C%EC%98%A5%EC%B9%B4%ED%8E%98-%EB%B0%B1%EB%AF%B8%EB%A6%AC-%EC%8B%9D%EB%8B%B9/"}
NEWS_HS = {"label": "399회 방송 소개 (뉴스버즈, 2026-12-19)", "url": "https://www.newsbuzz.co.kr/news/articleView.html?idxno=28030"}
NEWS_HS2 = {"label": "399회 방송 소개 — 백미리·발효 명인 (뉴스버즈, 2026-12-19)", "url": "https://www.newsbuzz.co.kr/news/articleView.html?idxno=28015"}
MUYE = {"label": "수원시 '무예24기 시범 공연' (화요일~일요일 11:00, 화성행궁)",
        "url": "https://www.suwon.go.kr/sw-www/sw-visitsuwon/sw-visitsuwon-01/sw-visitsuwon-01-01/sw-visitsuwon-01-01-03.jsp"}

HS_NEIGH = [
    {"name": T("Baengmi-ri village restaurant (Sagyejeol)", "백미리 어촌계 식당 (사계절)", "白美里の漁村食堂（サゲジョル）", "白美里渔村食堂（四季）", "白美里漁村食堂（四季）"),
     "kind": T("Seafood · run by the village women's association", "해산물 밥상 · 부녀회 운영", "海鮮定食・婦人会が運営", "海鲜套餐·村妇女会经营", "海鮮套餐·村婦女會經營"),
     "text": T("Clams, gobies and octopus that the villagers gather themselves, cooked by the village women's association.",
               "주민들이 직접 캔 바지락과 망둥어, 낙지 같은 제철 해산물을 부녀회원들이 차려 냅니다.",
               "住民が自ら採ったアサリやハゼ、タコなど旬の海産物を、婦人会のメンバーが料理して出します。",
               "村民亲手采集的花蛤、虾虎鱼、章鱼等时令海鲜，由村妇女会成员烹制。",
               "村民親手採集的花蛤、蝦虎魚、章魚等時令海鮮，由村婦女會成員烹製。"),
     "lat": 37.143457, "lng": 126.680143, "kakao": None, "sources": [NEWS_HS2, BLOG_HS]},
    {"name": T("Hanok café Gamtteul", "한옥 카페 감뜰", "韓屋カフェ・カムトゥル", "韩屋咖啡馆 柿园", "韓屋咖啡館 柿園"),
     "kind": T("Café in a family hanok · near the Jebudo road", "옛집을 고친 한옥 카페 · 제부도 가는 길", "実家の韓屋を改装したカフェ・済扶島への道沿い", "由老宅改建的韩屋咖啡馆·通往济扶岛的路上", "由老宅改建的韓屋咖啡館·通往濟扶島的路上"),
     "text": T("A father's childhood home turned café by the whole family; a persimmon tree over 120 years old stands in the yard, and the persimmon drink and mugwort brownies come from it.",
               "아버지가 나고 자란 옛집을 온 가족이 함께 고친 카페입니다. 마당의 120년 넘은 감나무에서 착안한 홍시 음료와 쑥·고구마 브라우니를 냅니다.",
               "父親が生まれ育った家を家族みんなで改装したカフェ。庭の樹齢120年を超える柿の木にちなんだ熟柿ドリンクや、ヨモギ・サツマイモのブラウニーがあります。",
               "父亲出生长大的老宅由全家人改建成咖啡馆。院中有一棵树龄120多年的柿子树，由此推出熟柿饮品和艾草、红薯布朗尼。",
               "父親出生長大的老宅由全家人改建成咖啡館。院中有一棵樹齡120多年的柿子樹，由此推出熟柿飲品和艾草、紅薯布朗尼。"),
     "lat": 37.174335, "lng": 126.679883, "kakao": None, "sources": [NEWS_HS, BLOG_HS]},
    {"name": T("Antique pork-cutlet restaurant (Alice's Garden)", "앤티크 경양식 돈가스집 (엘리스의정원)", "アンティークの洋食とんかつ店（アリスの庭）", "古董西餐炸猪排店（爱丽丝花园）", "古董西餐炸豬排店（愛麗絲花園）"),
     "kind": T("Korean-style Western food · Mado-myeon, about 10 km inland", "경양식 · 마도면 (해안에서 약 10 km)", "洋食・麻道面（海岸から約10 km）", "西餐·麻道面（距海岸约10公里）", "西餐·麻道面（距海岸約10公里）"),
     "text": T("A museum-like room of antiques, run for nine years by a mother with her chef son and her daughter.",
               "박물관처럼 앤티크 소품이 가득한 경양식집으로, 9년째 가게를 지켜 온 어머니를 셰프 아들과 딸이 함께 돕습니다.",
               "博物館のようにアンティークが並ぶ洋食店で、9年間店を守ってきた母を、シェフの息子と娘が手伝っています。",
               "店内摆满古董，像一座博物馆。母亲经营了九年，厨师儿子和女儿一起帮忙。",
               "店內擺滿古董，像一座博物館。母親經營了九年，廚師兒子和女兒一起幫忙。"),
     "lat": 37.186057, "lng": 126.760052, "kakao": None, "sources": [NEWS_HS, BLOG_HS]},
    {"name": T("Master of traditional sauces Lim Seong-ae", "전통장 발효 명인 임성애", "伝統醤の発酵名人 林成愛", "传统酱发酵名人 林成爱", "傳統醬發酵名人 林成愛"),
     "kind": T("Private workshop — no visiting information published", "개인 작업장 · 공개된 방문 정보 없음", "個人の作業場・公開された訪問情報なし", "私人作坊·无公开参观信息", "私人作坊·無公開參觀資訊"),
     "text": T("At 72, she boils local beans in a cauldron, pounds them and hangs the blocks on rice straw, as she learned from her mother and mother-in-law; named a master of traditional fermented sauces last year.",
               "화성에서 기른 콩을 가마솥에 삶아 절구로 빻고 볏짚에 메주를 띄웁니다. 친정어머니와 시어머니께 배운 방식 그대로이며, 지난해 전통장 발효 명인으로 선정됐습니다(72세).",
               "華城産の大豆を釜で煮て臼でつき、稲わらで味噌玉麹を発酵させます。実母と姑から教わったやり方のままで、昨年、伝統醤の発酵名人に選ばれました（72歳）。",
               "用华城本地大豆以大锅煮熟、石臼捣碎，再用稻草发酵酱块，沿用从母亲和婆婆那里学来的方法，去年被评为传统酱发酵名人（72岁）。",
               "用華城本地大豆以大鍋煮熟、石臼搗碎，再用稻草發酵醬塊，沿用從母親和婆婆那裡學來的方法，去年被評為傳統醬發酵名人（72歲）。"),
     "sources": [NEWS_HS2, EP]},
    {"name": T("Korea Traditional Horseback Martial Arts Troupe", "한국전통마상무예단", "韓国伝統馬上武芸団", "韩国传统马上武艺团", "韓國傳統馬上武藝團"),
     "kind": T("Trains at a riding ground in Hwaseong · see it in Suwon", "화성의 승마장에서 수련 · 수원에서 관람 가능", "華城の乗馬場で修練・水原で観覧可", "在华城马场训练·可在水原观看", "在華城馬場訓練·可在水原觀看"),
     "text": T("Teacher and student revive mounted archery and spear arts recorded in the Muyedobotongji (1790), the martial-arts manual compiled under King Jeongjo. To see these arts in person, the free Muye 24-gi show runs at Hwaseong Haenggung in Suwon, Tuesday–Sunday at 11:00.",
               "32년째 수련한 스승과 10년을 함께한 제자가 정조 때 편찬한 『무예도보통지』(1790)의 마상무예를 복원합니다. 직접 보려면 수원 화성행궁의 '무예24기 시범 공연'(화~일 11:00, 무료)을 찾아가세요.",
               "32年修練を続ける師匠と10年共に歩んだ弟子が、正祖の時代に編まれた『武芸図譜通志』（1790年）の馬上武芸を復元しています。実際に見るなら、水原・華城行宮の「武芸24技 示範公演」（火〜日11:00、無料）へ。",
               "修炼32年的师父和相伴10年的弟子，复原正祖时期编纂的《武艺图谱通志》（1790年）中的马上武艺。想亲眼观看，可前往水原华城行宫的“武艺24技示范表演”（周二至周日11:00，免费）。",
               "修煉32年的師父和相伴10年的弟子，復原正祖時期編纂的《武藝圖譜通志》（1790年）中的馬上武藝。想親眼觀看，可前往水原華城行宮的「武藝24技示範表演」（週二至週日11:00，免費）。"),
     "sources": [NEWS_HS, MUYE]},
]
add_neighbours("hwaseong_gungpyeong_sunset", HS_NEIGH)
add_neighbours("hwaseong_jeongok_bridge", HS_NEIGH)
