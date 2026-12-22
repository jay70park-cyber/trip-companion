"""'Local neighbours' walks from more KBS1 〈동네 한 바퀴〉 episodes (12/22, Jay: "register the rest").
Same rules as _mk_local.py: public places only as stops, facts from KTO / city sources, episode credited as text only.
Coordinates: Kakao Map (12/22 lookup). Run: python3 pipeline/stories/_mk_local2.py"""
from _mk_common import T, kto, stop, write


def ep_note(n, area, date):
    return T(
        f"Featured in KBS1's neighbourhood-walk show (ep. {n}, {area[0]}, {date[0]}). The walk uses public places only; facts are from official and tourism sources, listed at each stop.",
        f"KBS1 〈동네 한 바퀴〉 {n}회 {area[1]} 편({date[1]} 방영)에 소개된 곳 가운데 공공 장소만으로 만든 코스입니다. 사실은 공식·관광 자료로 확인했고 각 지점에 출처를 표시했습니다.",
        f"KBS1の町歩き番組（第{n}回・{area[2]}編、{date[2]}放送）で紹介された場所のうち、公共の場所だけで作ったコースです。内容は公式・観光資料で確認し、各地点に出典を示しています。",
        f"选自KBS1社区漫步节目第{n}期（{area[3]}篇，{date[3]}播出）介绍的地点，只收录公共场所。内容依据官方与旅游资料核实，各站注明出处。",
        f"選自KBS1社區漫步節目第{n}集（{area[4]}篇，{date[3]}播出）介紹的地點，只收錄公共場所。內容依據官方與旅遊資料核實，各站註明出處。")


def with_note(intro, note):
    return {l: intro[l] + " " + note[l] for l in intro}


def at(name, lat, lng, *a, **k):
    return stop(name, lat, lng, *a, **k)


# ------------------------------------------------------------------ 363회 서울 회현동·중림동 (2026-03-28)
EP363 = {"label": "KBS1 〈동네 한 바퀴〉 363회 '오래되고 새롭다 – 서울 회현동, 중림동' 소개 기사 (스포츠경향, 2026-03-28)",
         "url": "https://sports.khan.co.kr/article/202603281620003/"}
YAKHYEON = {"label": "서울 미디어허브 — 약현성당 (1892년, 우리나라 최초의 서양식 성당)", "url": "https://mediahub.seoul.go.kr/archives/1258913"}
N363 = ep_note(363, ("Hoehyeon-dong & Jungnim-dong, Seoul", "서울 회현동·중림동", "ソウル会賢洞・中林洞", "首尔会贤洞·中林洞", "首爾會賢洞·中林洞"),
               ("28 Mar 2026", "2026년 3월 28일", "2026年3月28日", "2026年3月28日"))
write({
    "id": "seoul_hoehyeon_jungnim", "type": "story", "theme": "local", "preview": True, "areas": [],
    "places": ["132180", "128162", "3107059", "250330", "2765202"],
    "name": T("Old and New: Namdaemun to Jungnim-dong", "오래되고 새롭다: 남대문에서 중림동까지", "古くて新しい：南大門から中林洞へ",
              "又旧又新：从南大门到中林洞", "又舊又新：從南大門到中林洞"),
    "start": {"poi": "회현역 4호선", "lat": 37.558761, "lng": 126.978437,
              "label": T("Hoehyeon Station (Line 4)", "회현역 (4호선)", "会賢駅（4号線）", "会贤站（4号线）", "會賢站（4號線）")},
    "intro": with_note(T(
        "Hoehyeon was once 'Namchon', the scholars' quarter on the slopes of Namsan; west of Seoul Station, Jungnim-dong keeps small shops and modern history. This walk crosses Korea's biggest traditional market, the city's great south gate, an old overpass turned park, and two Catholic landmarks. About 2.5 km, mostly flat.",
        "회현동은 조선 시대 북촌과 짝을 이루던 선비 마을 '남촌'이었고, 서울역 서쪽 중림동에는 작은 가게들과 근현대의 흔적이 남아 있습니다. 국내 최대 전통시장, 한양도성의 남쪽 대문, 고가도로를 고친 공원, 천주교 유적 두 곳을 차례로 걷습니다. 약 2.5 km, 대부분 평지입니다.",
        "会賢洞は朝鮮時代、北村と並ぶ両班の町「南村」でした。ソウル駅の西側の中林洞には小さな店と近現代の面影が残ります。韓国最大の伝統市場、都城の南大門、高架道路を生かした公園、カトリックの史跡2か所を歩きます。約2.5 km、ほぼ平坦です。",
        "会贤洞在朝鲜时代是与北村齐名的士人村“南村”；首尔站西边的中林洞保留着小店和近现代痕迹。本路线依次走过韩国最大的传统市场、汉阳都城南大门、由高架路改造的公园和两处天主教遗迹。约2.5公里，大多平坦。",
        "會賢洞在朝鮮時代是與北村齊名的士人村「南村」；首爾站西邊的中林洞保留著小店和近現代痕跡。本路線依次走過韓國最大的傳統市場、漢陽都城南大門、由高架路改造的公園和兩處天主教遺跡。約2.5公里，大多平坦。"), N363),
    "stops": [
        at("남대문시장", 37.559182, 126.977627,
           T("Namdaemun Market", "남대문시장", "南大門市場", "南大门市场", "南大門市場"),
           T("About 10,000 shops spread out around the south gate, and some 300,000 people come every day. Locals say 'if Namdaemun doesn't have it, Seoul doesn't': clothes, kitchenware, ginseng, glasses, cameras, and street food alleys for kalguksu and hotteok.",
             "숭례문을 중심으로 1만여 개 점포가 이어지고 하루 평균 30만 명이 찾습니다. \"남대문시장에 없으면 서울 어디에도 없다\"는 말처럼 옷, 그릇, 인삼, 안경, 카메라까지 있고, 칼국수와 호떡 골목도 유명합니다.",
             "崇礼門を中心に1万余りの店が連なり、1日平均30万人が訪れます。「南大門市場になければソウルのどこにもない」と言われ、服や食器、高麗人参、眼鏡、カメラまで揃い、カルグクスやホットクの路地も有名です。",
             "以崇礼门为中心绵延一万多家店铺，日均到访约30万人。俗话说“南大门市场没有的，首尔哪儿都没有”：服装、餐具、人参、眼镜、相机应有尽有，刀切面和糖饼小巷也很有名。",
             "以崇禮門為中心綿延一萬多家店鋪，日均到訪約30萬人。俗話說「南大門市場沒有的，首爾哪兒都沒有」：服裝、餐具、人參、眼鏡、相機應有盡有，刀切麵和糖餅小巷也很有名。"),
           [kto("남대문시장"), EP363]),
        at("숭례문", 37.560003, 126.975313,
           T("Sungnyemun (Namdaemun Gate)", "숭례문", "崇礼門（南大門）", "崇礼门（南大门）", "崇禮門（南大門）"),
           T("The south gate of the Joseon capital, first built in 1396 and the largest of the four great gates; its name board is written vertically. Tuesday–Sunday, 10:00–15:40, guards in Joseon dress re-enact the gate-watch ceremony.",
             "조선 도성의 남쪽 정문으로 1396년 처음 세워졌고, 사대문 가운데 가장 크며 현판 글씨를 세로로 쓴 것이 특징입니다. 화~일요일 10:00~15:40에는 조선 군사 복장의 파수군이 '숭례문 파수의식'을 재현합니다.",
             "朝鮮の都城の南の正門で、1396年に初めて建てられ、四大門のうち最も大きく、扁額の文字が縦書きなのが特徴です。火〜日曜の10:00〜15:40には、朝鮮の兵の装束をまとった番兵が「崇礼門把守儀式」を再現します。",
             "朝鲜都城的南正门，1396年始建，是四大门中最大的一座，匾额文字竖写是其特色。周二至周日10:00–15:40，身着朝鲜军服的守卫重现“崇礼门把守仪式”。",
             "朝鮮都城的南正門，1396年始建，是四大門中最大的一座，匾額文字豎寫是其特色。週二至週日10:00–15:40，身著朝鮮軍服的守衛重現「崇禮門把守儀式」。"),
           [kto("숭례문"), kto("2026 숭례문 파수의식"), EP363], year="1396"),
        at("서울로7017", 37.557109, 126.975414,
           T("Seoullo 7017", "서울로7017", "ソウルロ7017", "首尔路7017", "首爾路7017"),
           T("The old overpass by Seoul Station, built in 1970, became a walking park in 2017 — hence the name. Walk it west, above the rail tracks, towards Jungnim-dong.",
             "1970년 서울역 앞에 놓인 고가도로를 2017년 걷는 공원으로 바꾼 길이라 '7017'입니다. 철로 위를 지나 서쪽 중림동 방향으로 걸어가세요.",
             "1970年にソウル駅前に架けられた高架道路を、2017年に歩く公園へ変えた道なので「7017」。線路の上を通って西の中林洞方面へ歩きましょう。",
             "这条路原是1970年建在首尔站前的高架路，2017年改造成步行公园，因此叫“7017”。从铁轨上方向西走向中林洞。",
             "這條路原是1970年建在首爾站前的高架路，2017年改造成步行公園，因此叫「7017」。從鐵軌上方向西走向中林洞。"),
           [EP363], year="2017"),
        at("약현성당", 37.559108, 126.967479,
           T("Yakhyeon Catholic Church", "약현성당", "薬峴聖堂", "药岘圣堂", "藥峴聖堂"),
           T("Built in 1892 — Korea's first Western-style church in brick, six years before Myeongdong Cathedral. The hill was once a field of medicinal herbs, hence 'Yakhyeon'. A short climb; the terrace looks over Namdaemun and the city.",
             "1892년에 지은 우리나라 최초의 서양식 벽돌 성당으로, 명동성당보다 6년 앞섭니다. 예전에 약초를 기르던 고개라 '약현'이라 불렸습니다. 언덕을 조금 오르면 전망 데크에서 남대문과 도심이 보입니다.",
             "1892年に建てられた韓国初の西洋式れんが造りの聖堂で、明洞聖堂より6年早い建物です。かつて薬草を育てた峠だったので「薬峴」。少し坂を上ると展望デッキから南大門と都心が見えます。",
             "建于1892年，是韩国第一座西式砖造教堂，比明洞圣堂早6年。这里曾是种植药草的山岗，因此叫“药岘”。稍爬一段坡，观景台可望见南大门和市中心。",
             "建於1892年，是韓國第一座西式磚造教堂，比明洞聖堂早6年。這裡曾是種植藥草的山岡，因此叫「藥峴」。稍爬一段坡，觀景台可望見南大門和市中心。"),
           [kto("서울 약현성당"), YAKHYEON], year="1892"),
        at("서소문성지역사박물관", 37.560641, 126.969645,
           T("Seosomun Shrine History Museum", "서소문성지 역사박물관", "西小門聖地歴史博物館", "西小门圣地历史博物馆", "西小門聖地歷史博物館"),
           T("Outside the old west gate, Catholics were executed here in the 19th-century persecutions. The museum, opened in June 2019, sits under a park; go down to the open-sky square on the lowest floor. History talks every Thursday.",
             "옛 서소문 밖, 19세기 천주교 박해 때 신자들이 처형된 곳입니다. 2019년 6월 공원 아래에 문을 연 박물관으로, 맨 아래층 '하늘광장'까지 내려가 보세요. 매주 목요일 역사 해설이 있습니다.",
             "旧西小門の外、19世紀のカトリック迫害で信者が処刑された場所です。2019年6月に公園の地下に開館した博物館で、最下階の「空の広場」まで下りてみてください。毎週木曜に歴史解説があります。",
             "位于旧西小门外，19世纪天主教迫害时信徒在此被处决。博物馆于2019年6月在公园地下开馆，不妨下到最底层的“天空广场”。每周四有历史讲解。",
             "位於舊西小門外，19世紀天主教迫害時信徒在此被處決。博物館於2019年6月在公園地下開館，不妨下到最底層的「天空廣場」。每週四有歷史講解。"),
           [kto("서소문성지역사박물관")], year="2019"),
    ],
})

# ------------------------------------------------------------------ 371회 서울 송파구 (2026-05-23)
EP371 = {"label": "KBS1 〈동네 한 바퀴〉 371회 '세월 갈수록 눈부시다 – 서울 송파구' 소개 기사 (iMBC연예)",
         "url": "https://enews.imbc.com/News/ViewAmp/505727"}
SEOKCHON_MH = {"label": "서울 미디어허브 — 석촌동 고분군·송리단길", "url": "https://mediahub.seoul.go.kr/archives/1194774"}
LIGHTS = {"label": "서울 미디어허브 — 석촌호수·송리단길 '서울별빛명소' (2026-11-24)", "url": "https://mediahub.seoul.go.kr/archives/2020121"}
N371 = ep_note(371, ("Songpa-gu, Seoul", "서울 송파구", "ソウル松坡区", "首尔松坡区", "首爾松坡區"),
               ("23 May 2026", "2026년 5월 23일", "2026年5月23日", "2026年5月23日"))
write({
    "id": "seoul_songpa_baekje", "type": "story", "theme": "local", "preview": True, "areas": [],
    "places": ["127466", "2994877", "754052"],
    "name": T("Baekje Tombs to Songridan-gil", "백제 고분에서 송리단길까지", "百済の古墳からソンリダンギルへ", "从百济古坟到松里团路", "從百濟古墳到松里團路"),
    "start": {"poi": "석촌역 8호선", "lat": 37.505414, "lng": 127.107004,
              "label": T("Seokchon Station (Lines 8 & 9)", "석촌역 (8·9호선)", "石村駅（8・9号線）", "石村站（8·9号线）", "石村站（8·9號線）")},
    "intro": with_note(T(
        "Two thousand years ago Songpa was the first capital of Baekje. Today its royal stone tombs sit in a quiet park between flats and the Lotte World Tower, a short walk from a lane of converted houses full of cafés and from Seokchon Lake. About 2.5 km, flat.",
        "2천 년 전 송파 일대는 백제의 첫 도읍이었습니다. 왕들의 돌무지무덤이 아파트와 롯데월드타워 사이 조용한 공원으로 남아 있고, 가정집을 고친 카페 골목 송리단길과 석촌호수가 가까이 있습니다. 약 2.5 km, 평지입니다.",
        "2千年前、松坡一帯は百済の最初の都でした。王たちの積石塚がマンションとロッテワールドタワーの間の静かな公園に残り、民家を改装したカフェ通りソンリダンギルと石村湖がすぐ近くです。約2.5 km、平坦です。",
        "两千年前，松坡一带是百济的第一座都城。王陵积石冢如今是公寓与乐天世界塔之间的安静公园，附近就是由民宅改建的咖啡街松里团路和石村湖。约2.5公里，平坦。",
        "兩千年前，松坡一帶是百濟的第一座都城。王陵積石塚如今是公寓與樂天世界塔之間的安靜公園，附近就是由民宅改建的咖啡街松里團路和石村湖。約2.5公里，平坦。"), N371),
    "stops": [
        at("서울석촌동고분군", 37.502323, 127.102191,
           T("Seokchon-dong Baekje Tombs", "석촌동 고분군", "石村洞古墳群", "石村洞古坟群", "石村洞古墳群"),
           T("Tombs of Baekje kings and nobles from the Hanseong period. Around 300 once stood here; only the western part survives. The largest, No. 3 — 50.8 m wide and 4.5 m high in three stepped tiers — is thought to be King Geunchogo's. 'Seokchon', stone village, is named after these stone mounds.",
             "백제 한성기 왕과 귀족의 무덤입니다. 한때 300여 기가 있었지만 지금은 서쪽 일부만 남았습니다. 가장 큰 3호분은 너비 50.8 m, 높이 4.5 m의 3단 돌무지무덤으로 근초고왕의 무덤으로 추정됩니다. '석촌(돌마을)'이라는 이름도 이 돌무지무덤에서 나왔습니다.",
             "百済・漢城期の王と貴族の墓です。かつて300基余りありましたが、今は西側の一部だけが残ります。最大の3号墳は幅50.8 m、高さ4.5 mの3段の積石塚で、近肖古王の墓と推定されます。「石村」という地名もこの積石塚に由来します。",
             "百济汉城时期王族和贵族的墓葬。曾有约300座，如今只剩西侧一部分。最大的3号坟宽50.8米、高4.5米，为三层阶梯式积石冢，推测是近肖古王之墓。“石村”之名也来自这些积石冢。",
             "百濟漢城時期王族和貴族的墓葬。曾有約300座，如今只剩西側一部分。最大的3號墳寬50.8公尺、高4.5公尺，為三層階梯式積石塚，推測是近肖古王之墓。「石村」之名也來自這些積石塚。"),
           [kto("서울 석촌동 고분군"), SEOKCHON_MH, EP371]),
        at("송리단길", 37.509325, 127.110416,
           T("Songridan-gil", "송리단길", "ソンリダンギル", "松里团路", "松里團路"),
           T("Old house lanes between Seokchon Lake and Songpanaru Station, now cafés in converted homes, small design shops and places where you can make your own keycaps or pens. Lotte World Tower rises over the rooftops.",
             "석촌호수 동호에서 송파나루역까지 이어지는 옛 주택가 골목으로, 가정집을 고친 카페와 소품 가게, 키캡·볼펜을 직접 꾸미는 체험 가게가 모여 있습니다. 지붕 너머로 롯데월드타워가 보입니다.",
             "石村湖の東湖から松坡ナル駅まで続く昔の住宅街の路地で、民家を改装したカフェや雑貨店、キーキャップやボールペンを自分で飾れる体験店が集まっています。屋根の向こうにロッテワールドタワーが見えます。",
             "从石村湖东湖延伸到松坡渡口站的老住宅区小巷，聚集着民宅改建的咖啡馆、杂货店，以及可以自己装饰键帽和圆珠笔的体验店。屋顶后方耸立着乐天世界塔。",
             "從石村湖東湖延伸到松坡渡口站的老住宅區小巷，聚集著民宅改建的咖啡館、雜貨店，以及可以自己裝飾鍵帽和原子筆的體驗店。屋頂後方聳立著樂天世界塔。"),
           [kto("송리단길"), EP371], snapM=15),
        at("석촌호수", 37.512296, 127.107618,
           T("Seokchon Lake (East Lake)", "석촌호수 동호", "石村湖（東湖）", "石村湖（东湖）", "石村湖（東湖）"),
           T("A leftover piece of an old Han River channel: the river was filled in from 1969 and part was kept as a lake, made into a park in the 1980s. A path circles both lakes; on winter evenings the shore is lit as one of Seoul's light spots.",
             "옛 한강 샛강(송파강)이 1969년부터 매립될 때 일부를 호수로 남긴 곳으로, 1980년대 공원이 되었습니다. 두 호수를 도는 산책로가 있고, 겨울 저녁에는 '서울별빛명소'로 호숫가에 불빛이 켜집니다.",
             "かつての漢江の支流（松坡江）が1969年から埋め立てられた際、一部を湖として残した場所で、1980年代に公園になりました。二つの湖を巡る散策路があり、冬の夜は「ソウルの光の名所」として湖畔が彩られます。",
             "1969年起填埋汉江支流（松坡江）时保留下来的一段，1980年代改建为公园。有环绕东西两湖的步道，冬季傍晚湖畔会亮起灯光，成为“首尔星光名所”。",
             "1969年起填埋漢江支流（松坡江）時保留下來的一段，1980年代改建為公園。有環繞東西兩湖的步道，冬季傍晚湖畔會亮起燈光，成為「首爾星光名所」。"),
           [kto("석촌호수"), LIGHTS], snapM=20),
    ],
})

# ------------------------------------------------------------------ 364회 부산 (2026-04-04)
EP364 = {"label": "KBS1 〈동네 한 바퀴〉 364회 '인생은 봄날이다 – 부산광역시' 소개 기사 (스포츠경향, 2026-04-04)",
         "url": "https://sports.khan.co.kr/article/202604041855003"}
N364 = ep_note(364, ("Busan", "부산", "釜山", "釜山", "釜山"), ("4 Apr 2026", "2026년 4월 4일", "2026年4月4日", "2026年4月4日"))
write({
    "id": "busan_nampo_spring", "type": "story", "theme": "local", "preview": True, "areas": [],
    "places": ["126121", "132190", "1607655"],
    "name": T("Busan: Hillside Lanes to the Fish Auction", "부산 산복도로에서 어시장까지", "釜山・山腹道路から魚市場へ", "釜山：从山腹道路到鱼市", "釜山：從山腹道路到魚市"),
    "start": {"poi": "영주동오름길 모노레일", "lat": 35.109391, "lng": 129.031862,
              "label": T("Yeongju-dong hillside monorail", "영주동 오름길 모노레일", "瀛州洞オルムギル・モノレール", "瀛州洞上坡路单轨车", "瀛州洞上坡路單軌車")},
    "intro": with_note(T(
        "Down from a hillside village to the harbour: the stair-lanes of Yeongju-dong, Yongdusan Park above Nampo-dong, the old grilled-mackerel alley, Jagalchi, and Korea's biggest fish auction. About 4 km, mostly downhill. The auction is busiest before dawn; the markets are best in the morning.",
        "산비탈 마을에서 항구까지 내려가는 길입니다. 영주동 산복도로 계단길, 남포동 위 용두산공원, 옛 고갈비 골목, 자갈치시장, 국내 최대 수산물 경매장까지 걷습니다. 약 4 km, 대부분 내리막입니다. 경매는 새벽에 가장 활발하고 시장은 아침이 좋습니다.",
        "山の斜面の町から港へ下る道です。瀛州洞の山腹道路の階段路地、南浦洞の上の龍頭山公園、昔のコガルビ（焼きサバ）横丁、チャガルチ市場、韓国最大の水産物競り場まで歩きます。約4 km、ほぼ下り坂。競りは夜明け前が最も活発で、市場は朝がおすすめです。",
        "从山坡村落走到港口：瀛州洞山腹道路的阶梯小巷、南浦洞上方的龙头山公园、昔日的烤鲭鱼小巷、札嘎其市场，以及韩国最大的水产拍卖场。约4公里，大多下坡。拍卖在黎明前最热闹，市场早上去最好。",
        "從山坡村落走到港口：瀛州洞山腹道路的階梯小巷、南浦洞上方的龍頭山公園、昔日的烤鯖魚小巷、札嘎其市場，以及韓國最大的水產拍賣場。約4公里，大多下坡。拍賣在黎明前最熱鬧，市場早上去最好。"), N364),
    "stops": [
        at("영주동오름길 모노레일", 35.109391, 129.031862,
           T("Yeongju-dong Hillside Lanes", "영주동 산복도로 마을", "瀛州洞の山腹道路の町", "瀛州洞山腹道路村", "瀛州洞山腹道路村"),
           T("Houses crowd the slope, stair upon stair. A monorail now carries residents up and down, but the climb is still part of daily life — and the top looks over the whole port. The episode followed an elderly couple who made their home here after a long, hard road.",
             "집들이 비탈에 옹기종기 모여 계단 위에 계단이 이어집니다. 이제는 모노레일이 생겨 오르내리기 수월해졌고, 위에서는 부산항이 한눈에 내려다보입니다. 방송은 굴곡진 삶 끝에 이곳에 자리 잡은 노부부의 이야기를 담았습니다.",
             "家々が斜面に寄り集まり、階段の上にまた階段が続きます。今はモノレールができて上り下りが楽になり、上からは釜山港が一望できます。番組では、波乱の人生の末にここに落ち着いた老夫婦を紹介しました。",
             "房屋簇拥在山坡上，台阶连着台阶。如今有了单轨车，上下方便多了，从高处可俯瞰整个釜山港。节目讲述了一对历经坎坷后在此安家的老夫妇的故事。",
             "房屋簇擁在山坡上，台階連著台階。如今有了單軌車，上下方便多了，從高處可俯瞰整個釜山港。節目講述了一對歷經坎坷後在此安家的老夫婦的故事。"),
           [EP364]),
        at("용두산공원", 35.100931, 129.032443,
           T("Yongdusan Park", "용두산공원", "龍頭山公園", "龙头山公园", "龍頭山公園"),
           T("One of Busan's three famous hills, named for its dragon-head shape said to swallow raiders from the sea. Busan Tower observatory, a statue of Admiral Yi Sun-sin and a flower clock are at the top; escalators run down to Nampo-dong.",
             "부산의 3대 명산 가운데 하나로, 산세가 바다에서 오는 왜구를 삼킬 용의 머리 같다 하여 용두산이라 불렸습니다. 정상에 부산타워 전망대, 이순신 장군 동상, 꽃시계가 있고 남포동까지 에스컬레이터로 내려갈 수 있습니다.",
             "釜山の三大名山の一つで、山の形が海から来る倭寇を呑み込む竜の頭のようだとして龍頭山と呼ばれました。頂上に釜山タワー展望台、李舜臣将軍の銅像、花時計があり、南浦洞までエスカレーターで下りられます。",
             "釜山三大名山之一，因山势像能吞下海上来犯倭寇的龙头而得名。山顶有釜山塔观景台、李舜臣将军铜像和花钟，可乘自动扶梯下到南浦洞。",
             "釜山三大名山之一，因山勢像能吞下海上來犯倭寇的龍頭而得名。山頂有釜山塔觀景台、李舜臣將軍銅像和花鐘，可乘手扶梯下到南浦洞。"),
           [kto("용두산공원")]),
        at("고갈비골목", 35.099373, 129.032032,
           T("Grilled Mackerel Alley", "남포동 고갈비 골목", "南浦洞コガルビ横丁", "南浦洞烤鲭鱼小巷", "南浦洞烤鯖魚小巷"),
           T("Mackerel smoke once filled this whole lane, the cheap feast of the young. Only a few shops remain, one of them over 50 years old — the taste of a generation's youth.",
             "고등어 굽는 연기와 냄새가 골목을 가득 채우던, 그 시절 청춘들의 값싼 잔칫상이었습니다. 지금은 몇 집만 남았고, 그중 50년 넘게 자리를 지킨 가게가 있습니다.",
             "サバを焼く煙と匂いが路地いっぱいに広がった、あの頃の若者たちの安いごちそうでした。今は数軒だけが残り、その中に50年以上続く店があります。",
             "烤鲭鱼的烟和香味曾弥漫整条小巷，是那个年代年轻人的平价盛宴。如今只剩几家，其中一家已经营50多年。",
             "烤鯖魚的煙和香味曾瀰漫整條小巷，是那個年代年輕人的平價盛宴。如今只剩幾家，其中一家已經營50多年。"),
           [EP364]),
        at("자갈치시장", 35.096620, 129.030580,
           T("Jagalchi Market", "자갈치시장", "チャガルチ市場", "札嘎其市场", "札嘎其市場"),
           T("With Gukje and Bupyeong Kkangtong markets, Busan's signature market: a lively open-air quay and a modern indoor hall. Pick fish downstairs and have it served as sashimi, grilled or in a spicy stew upstairs, with the harbour in view.",
             "국제시장, 부평깡통시장과 함께 부산을 대표하는 전통시장으로, 활기찬 야외 시장과 깔끔한 실내 시장으로 나뉩니다. 아래층에서 생선을 고르면 위층에서 회, 생선구이, 매운탕으로 차려 주고, 창밖으로 바다가 보입니다.",
             "国際市場、富平カントン市場と並ぶ釜山を代表する伝統市場で、活気ある屋外市場ときれいな屋内市場に分かれます。下の階で魚を選ぶと上の階で刺身や焼き魚、メウンタンにしてくれ、窓の外に海が見えます。",
             "与国际市场、富平罐头市场并称釜山代表性的传统市场，分为热闹的露天市场和整洁的室内市场。在楼下选好鱼，楼上可做成生鱼片、烤鱼或辣鱼汤，窗外就是大海。",
             "與國際市場、富平罐頭市場並稱釜山代表性的傳統市場，分為熱鬧的露天市場和整潔的室內市場。在樓下選好魚，樓上可做成生魚片、烤魚或辣魚湯，窗外就是大海。"),
           [kto("부산 자갈치시장")]),
        at("부산공동어시장", 35.088641, 129.025209,
           T("Busan Cooperative Fish Market", "부산공동어시장", "釜山共同魚市場", "釜山共同鱼市场", "釜山共同魚市場"),
           T("Opened in 1963, it auctions about 30% of all fish landed in Korea — mackerel, hairtail, squid and some 100 other kinds. The auction floor is busiest before dawn. It is a working market: watch from the edges and keep clear of forklifts and crates.",
             "1963년 문을 연 산지 경매시장으로 국내 수산물 위판의 약 30%를 맡고 있으며, 고등어·갈치·오징어 등 100여 종을 다룹니다. 경매는 새벽에 가장 활발합니다. 일하는 시장이니 가장자리에서 보고 지게차와 상자를 피하세요.",
             "1963年に開場した産地の競り市場で、韓国の水産物の水揚げの約30%を担い、サバ・タチウオ・イカなど100種余りを扱います。競りは夜明け前が最も活発です。働く市場なので、端から見学し、フォークリフトや箱に気をつけてください。",
             "1963年开业的产地拍卖市场，承担韩国约30%的水产品拍卖，经营鲭鱼、带鱼、鱿鱼等约100种。拍卖在黎明前最热闹。这里是工作中的市场，请在边上观看，注意避让叉车和货箱。",
             "1963年開業的產地拍賣市場，承擔韓國約30%的水產品拍賣，經營鯖魚、帶魚、魷魚等約100種。拍賣在黎明前最熱鬧。這裡是工作中的市場，請在邊上觀看，注意避讓堆高機和貨箱。"),
           [kto("부산공동어시장"), EP364], year="1963"),
    ],
})
