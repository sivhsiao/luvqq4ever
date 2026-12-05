/**
 * ============================================================
 *  兩周年紀念網頁 — 專屬設定檔 (config.js)
 * ============================================================
 *  使用方式：
 *  1. 直接修改下方引號內的文字、日期與數字即可。
 *  2. 照片請放進同資料夾底下的 `photos/` 資料夾，
 *     例如把照片命名為 `01.jpg`，並在 image 欄位填入 `"photos/01.jpg"`。
 *  3. 若暫時留空 `""`，網頁會自動顯示電影底片風格的預設佔位畫面。
 * ============================================================
 */

window.ANNIVERSARY_CONFIG = {
  // 【1】基本資訊與開場畫面
  meta: {
    pageTitle: "CHAPTER II · 我們的兩周年放映廳",
    chapterTag: "CHAPTER II · TWO YEARS EDITION",
    filmStock: "KODAK PORTRA 400 · 35MM",
    partnerA: "蕭煜詮",
    partnerB: "王若姸",
    heroHeadline: "謝謝妳，讓這兩年的每一幀都值得珍藏",
    heroSubtitle: "從初次心動到日常相伴，這是一卷只為我們沖洗的底片，未完待續。",
    enterButtonText: "開始放映 OUR STORY",
    // 在一起的起始日期（格式：YYYY-MM-DDTHH:MM:SS），網頁會自動計算在一起的總天數與秒數
    startDate: "2024-12-06T00:00:00",
    anniversaryLabel: "2024.12.06 — 2026.12.06",
  },

  // 【2】背景音樂（支援依區塊滑動自動切歌＋平滑淡入淡出）
  music: {
    src: "music/日常的鏡頭.mp3",
    youtubeId: "",
    title: "日常的鏡頭",
    // 各區塊對應配樂（滑到該區塊時自動淡入淡出切歌；右上角只顯示歌名）
    sectionTracks: {
      hero: { src: "music/日常的鏡頭.mp3", title: "日常的鏡頭" },
      counter: { src: "music/日常的鏡頭.mp3", title: "日常的鏡頭" },
      reel: {
        src: "music/vd6s.net 王若琳 Joanna Wang - 有你的快樂_320k.mp3",
        title: "有你的快樂",
      },
      timeline: { src: "music/日本房間.mp3", title: "日本房間" },
      letter: { src: "music/Piccolo Amore.mp3", title: "Piccolo Amore" },
      surprise: {
        src: "music/vd6s.net 玖壹壹-愛的總舖師_320k.mp3",
        title: "愛的總舖師",
      },
      chapter3: {
        src: "music/溫室雜草 Easy Weeds【那天我們看著星夜】demo_320k.mp3",
        title: "那天我們看著星夜",
      },
    },
    // 完整 11 首專屬歌單（點右上角 ⏭ 可手動切換）
    playlist: [
      { src: "music/日常的鏡頭.mp3", title: "日常的鏡頭" },
      { src: "music/vd6s.net 王若琳 Joanna Wang - 有你的快樂_320k.mp3", title: "有你的快樂" },
      { src: "music/日本房間.mp3", title: "日本房間" },
      { src: "music/Piccolo Amore.mp3", title: "Piccolo Amore" },
      { src: "music/vd6s.net 玖壹壹-愛的總舖師_320k.mp3", title: "愛的總舖師" },
      { src: "music/溫室雜草 Easy Weeds【那天我們看著星夜】demo_320k.mp3", title: "那天我們看著星夜" },
      { src: "music/vd6s.net 我愛你不用懷疑_320k.mp3", title: "我愛你不用懷疑" },
      { src: "music/Hotbox_320k.mp3", title: "Hotbox" },
      { src: "music/Short Stay_320k.mp3", title: "Short Stay" },
      { src: "music/Simple Plan - Perfect (Official Video) [HD]_320k.mp3", title: "Perfect" },
      { src: "music/vd6s.net Panic! At The Disco_ I Write Sins Not Tragedies [OFFICIAL VIDEO]_320k.mp3", title: "I Write Sins Not Tragedies" },
    ],
  },

  // 【3】兩年共同數據（電影場記風格）
  stats: [
    {
      label: "TOGETHER CITIES",
      value: "9",
      unit: "座城市",
      note: "一起走過大街小巷、遊山玩水",
    },
    {
      label: "MIDNIGHT SNACKS",
      value: "99+",
      unit: "頓宵夜",
      note: "說好減肥卻總是一起破戒",
    },
    {
      label: "HUGGING TIMES",
      value: "999+",
      unit: "次抱抱",
      note: "不分時間場合都要抱抱",
    },
    {
      label: "CAPTURED FRAMES",
      value: "2000+",
      unit: "張合照",
      note: "相簿裡滿滿都是妳的笑容",
    },
  ],

  // 【4】35mm 膠捲相簿（橫向底片輪播，點擊可放大觀看）
  filmstrip: [
    {
      frame: "01A",
      date: "24.12.06",
      caption: "故事開始的那一天",
      image: ["photos/01A-2.jpg", "photos/01A.jpg", "photos/01A-3.jpg"],
      mood: "sunset",
    },
    {
      frame: "02A",
      date: "25.02.14",
      caption: "第一次情人節約會（有點不浪漫ㄉ）",
      image: ["photos/02A-1.jpg", "photos/02A-2.jpg"],
      mood: "amber",
    },
    {
      frame: "03A",
      date: "25.02.28",
      caption: "海邊的橘色日落",
      image: [
        "03A/IMG_4734.jpg",
        "03A/fxn 2025-02-28 173636.727.jpg",
        "03A/fxn 2025-02-28 162906.170.jpg",
        "03A/IMG_4734.mov",
        "03A/IMG_4719.MOV",
      ],
      mood: "ocean",
    },
    {
      frame: "04A",
      date: "25.12.06",
      caption: "一周年，謝謝妳一直在",
      image: [
        // 合照優先
        "1 annv/IMG_1112.jpg",
        "1 annv/IMG_1111.jpg",
        "1 annv/IMG_1116.jpg",
        "1 annv/3B5C386C-A72A-48C8-A128-0A8C35BC9422.jpg",
        "1 annv/IMG_7921.JPG",
        "1 annv/IMG_1110.jpg",
        "1 annv/IMG_1151.JPG",
        // 其他照片與影片
        "1 annv/00CE12AF-4E14-481D-89CB-D0C467003C47.jpg",
        "1 annv/B6BFC12F-7154-4A6C-AE30-4AABD82B6605.jpg",
        "1 annv/IMG_1097.JPG",
        "1 annv/IMG_1126.JPG",
        "1 annv/IMG_1127.JPG",
        "1 annv/IMG_1134.JPG",
        "1 annv/IMG_1135.jpg",
        "1 annv/IMG_1136.jpg",
        "1 annv/IMG_1142.JPG",
        "1 annv/IMG_1143.JPG",
        "1 annv/IMG_1144.JPG",
        "1 annv/IMG_1148.JPG",
        "1 annv/IMG_1161.JPG",
        "1 annv/IMG_1164.JPG",
        "1 annv/IMG_1211.JPG",
        "1 annv/1ac55e1a4b9944e789d76f2963a2a69f.mov",
        "1 annv/76b13b6523f447558661ab4c68b57b9a.mov",
        "1 annv/efd37d38507846e698d7ad3a8f135907.mov",
      ],
      mood: "gold",
    },
    {
      frame: "05A",
      date: "26.08.27~09.01",
      caption: "魂牽夢縈ㄉ泰國行",
      image: [
        // 合照與牽手照優先
        "Photos-1-001/SCRL_0023.jpg",
        "Photos-1-001/IMG_7837.JPG",
        "Photos-1-001/SCRL_0016.jpg",
        // 其他照片與影片
        "Photos-1-001/IMG_7449.JPG",
        "Photos-1-001/IMG_7833.JPG",
        "Photos-1-001/SCRL_0007.jpg",
        "Photos-1-001/SCRL_0008.jpg",
        "Photos-1-001/SCRL_0009.jpg",
        "Photos-1-001/SCRL_0010.jpg",
        "Photos-1-001/SCRL_0011.jpg",
        "Photos-1-001/SCRL_0013.jpg",
        "Photos-1-001/SCRL_0014.jpg",
        "Photos-1-001/SCRL_0015.jpg",
        "Photos-1-001/SCRL_0017.jpg",
        "Photos-1-001/SCRL_0018.jpg",
        "Photos-1-001/SCRL_0019.jpg",
        "Photos-1-001/SCRL_0020.jpg",
        "Photos-1-001/SCRL_0021.jpg",
        "Photos-1-001/SCRL_0022.jpg",
        "Photos-1-001/SCRL_0024.jpg",
        "Photos-1-001/SCRL_0025.jpg",
        "Photos-1-001/SCRL_0026.jpg",
        "Photos-1-001/SCRL_0027.jpg",
        "Photos-1-001/IMG_7834.MOV",
        "Photos-1-001/video-panel-40FF14B4-B05B-4D7A-A298-75267193E8F9.mp4",
        "Photos-1-001/video-panel-9C63195B-6289-421B-89CE-D20C3BA12754.mp4",
      ],
      mood: "forest",
    },
    {
      frame: "06A",
      date: "26.10.18",
      caption: "秋季ㄉ幸福點點滴滴",
      image: [
        // 合照優先
        "photos/07A-3.jpg",
        "photos/07A-1.jpg",
        "photos/07A-2.jpg",
        "photos/07A-4.jpg",
        "photos/07A-5.jpg",
      ],
      mood: "sepia",
    },
  ],

  // 【5】兩年回憶時間軸（拍立得相框卡片，可自由增減項目）
  timeline: [
    {
      scene: "SCENE 01",
      dateStamp: "24 12 14",
      displayDate: "2024 年 12 月 14 日",
      title: "序幕：我們第一次見面",
      location: "第一次見面的地方",
      story:
        "還記得那天心跳快到幾乎聽不見周圍的聲音。從妳出現的那一刻，被妳的美貌震驚了好久，平淡的日子開始有了最溫柔的濾鏡。",
      image: [
        "1214/IMG_3063.JPG",
        "1214/IMG_3062.JPG",
        "1214/IMG_3066.JPG",
        "1214/A1FDABE9-89C2-4244-B09D-8E6B8099AD57.jpg",
        "1214/fxn 2024-12-14 192129.315.jpg",
        "1214/C3DF97D6-BBFA-4218-8118-0D880BEF559F.jpg",
        "1214/IMG_3061.JPG",
        "1214/IMG_3049.PNG",
        "1214/IMG_3063.MP4",
        "1214/IMG_3062.MP4",
        "1214/IMG_3061.MP4",
      ],
      mood: "sunset",
    },
    {
      scene: "SCENE 02",
      dateStamp: "25 03 15",
      displayDate: "2025 年 3 月",
      title: "兩天一夜音樂祭小旅行",
      location: "音樂祭 · 中壢",
      story:
        "一起衝兩天一夜的音樂祭、晚上住在中壢，穿著雨衣在現場聽團、跟著節奏搖擺，累了就一起找宵夜回房間聊天。只要身邊是妳，連淋雨和趕車都是最棒的回憶。",
      image: [
        "scene02/IMG_5056.JPG",
        "scene02/IMG_5057.JPG",
        "scene02/IMG_5048.JPG",
        "scene02/IMG_4995.JPG",
        "scene02/IMG_5055.JPG",
        "scene02/IMG_4998.JPG",
        "scene02/IMG_5003.JPG",
        "scene02/IMG_5080.JPG",
        "scene02/IMG_5081.JPG",
        "scene02/IMG_5005.JPG",
        "scene02/IMG_5060.JPG",
        "scene02/IMG_5061.JPG",
        "scene02/IMG_5067.JPG",
      ],
      mood: "ocean",
    },
    {
      scene: "SCENE 03",
      dateStamp: "25 12 06",
      displayDate: "2025 年 12 月 6 日",
      title: "一周年：從心動走向安心",
      location: "一周年紀念日",
      story:
        "走過第一個春夏秋冬，我們越來越懂彼此的小脾氣與小習慣，也開始把對方放進未來的每一個計畫裡。",
      image: [
        "1 annv/IMG_1112.jpg",
        "1 annv/IMG_1111.jpg",
        "1 annv/IMG_1116.jpg",
        "1 annv/3B5C386C-A72A-48C8-A128-0A8C35BC9422.jpg",
        "1 annv/IMG_7921.JPG",
        "1 annv/IMG_1110.jpg",
        "1 annv/IMG_1151.JPG",
        "1 annv/IMG_1097.JPG",
        "1 annv/IMG_1142.JPG",
        "1 annv/IMG_1211.JPG",
        "1 annv/IMG_1161.JPG",
        "1 annv/IMG_1164.JPG",
      ],
      mood: "gold",
    },
    {
      scene: "SCENE 04",
      dateStamp: "26 12 21",
      displayDate: "2026 年 冬天 · 12/21",
      title: "深夜烏來泡湯之旅",
      location: "烏來溫泉",
      story:
        "下午一起逛完玩具市集，晚上突然說走就走衝上烏來泡湯屋，結果泡完覺得太晚了，兩個人就在冬夜裡到處問有沒有旅館還能住！最後順利住下來，隔天還吃了超滿足的烤麻糬——能跟妳一起這樣隨性冒險，真的太幸福了。",
      image: [
        "photos/scene04-1.jpg",
        "photos/scene04-2.jpg",
        "photos/scene04-3.jpg",
        "photos/scene04-4.jpg",
        "photos/scene04-5.jpg",
        "photos/scene04-6.jpg",
      ],
      mood: "amber",
    },
    {
      scene: "SCENE 05",
      dateStamp: "26 12 06",
      displayDate: "2026 年 12 月 6 日",
      title: "第二章：兩周年快樂",
      location: "今日限定 · 等待今晚的合照",
      story:
        "謝謝妳這 730 天的包容、偏愛與陪伴。這一格先為今天留白，接下來的第三年、第五年、第十年，我都想繼續當妳的專屬攝影師與頭號觀眾。",
      image: "",
      mood: "night",
    },
  ],

  // 【6】互動情書（點擊火漆印章拆封）
  letter: {
    sectionEyebrow: "PRIVATE SCREENING · 給妳的一封信",
    sectionTitle: "拆封我們的兩周年情書",
    envelopeHint: "點擊火漆印章拆開信封",
    salutation: "親愛ㄉQQ寶：",
    paragraphs: [
      "剎那間，我們已經一起走過ㄌ七百多個日子。",
      "回頭翻看這兩年ㄉ相簿與對話紀錄，才發現原來我們一起解鎖ㄌ這麼多超酷又珍貴ㄉ回憶！從第一次一起去淡水玩、在陽光灑落ㄉ紅磚牆下恩愛合照，到一周年紀念日一起看金色ㄉ夕陽、送妳漂漂花、收到妳送ㄉ皮夾禮物，以及妳緊緊縮在我懷裡取暖、一起迎接燦爛ㄉ跨年煙火。",
      "我們也一起去看烏來ㄉ瀑布跟一道幸運ㄉ彩虹；去很多專場跟音樂祭；妳幫我畫超帥ㄉ骷髏彩繪妝參加萬聖節活動；還有一起走過掛滿紅燈籠ㄉ九份老街、去台南吃美食；以及我長大後第一次出國，跟妳去ㄌ曼谷好多地方，還在泰國一起體驗起飛ㄉ奇妙時刻。不管是在飛機上用狗狗濾鏡搞怪自拍，還是在車上十指緊扣、或夜色裡妳緊緊挽著我ㄉ手臂、累到靠著我ㄉ肩膀安心睡著，有妳在ㄉ地方，去哪裡都像在度假！",
      "在台灣，我們也有數不盡ㄉ日常幸福時刻。不管是晴天雨天，載著妳騎車穿梭在新北台北亂亂晃，在陽光街頭並肩散步、一起大口吃好好吃ㄉ東西；一起打卡超夢幻ㄉ藍色拉麵，帶上漂亮ㄉ蕾絲花束在餐酒館裡約會，以及一起健身，練完再去探索有什麼好吃ㄉ晚餐！",
      "這兩年我們走進彼此ㄉ生活，謝謝妳帶我參加舅舅ㄉ婚禮，讓我有機會見到阿嬤一面，雖然那是第一次也是最後一次，但能陪在妳身邊一起參與這些重要ㄉ時刻，對我來說意義非凡。從一開始ㄉ磨合，到現在一個眼神就懂彼此在想什麼，謝謝妳讓我變成一個更懂得去愛人、也更溫柔ㄉ人。雖然偶爾我會亂發脾氣，妳也會有低潮ㄉ時刻，尤其在我準備國考、被法條跟報告壓得喘不過氣ㄉ時候，謝謝妳總是不厭其煩聽我碎念、接住我ㄉ情緒、給我最大ㄉ鼓勵。我們就這樣手牽著手走到ㄌ現在，這是我兩年前完全沒想過ㄉ生活。謝謝寶一直伴我左右、不離不棄，讓我在忙碌ㄉ世界裡，永遠有一個可以安心靠岸ㄉ所在。",
      "我可能不完美、還有些自卑，但因為有妳存在我ㄉ生命中，我每天都想成為更好ㄉ自己。以後賺很多錢錢，我要帶妳去比曼谷、沖繩更遠ㄉ地方遊山玩水、看遍風景，一起買很多喜歡ㄉ東C。謝謝泥在我展現真實ㄉ樣貌後，沒有被我嚇跑，反倒是接納擁抱我ㄉ許多缺陷，這個世界上除ㄌ家人，應該只有妳是最懂我ㄉ <3",
      "兩年只是這部電影ㄉ前奏，希望未來ㄉ三周年、五周年、十周年，我們依然像現在一樣愛鬥嘴、愛大笑，把全世界ㄉ美食都吃遍。未來ㄉ每一場戲、每一個春夏秋冬，我都想繼續牽著妳ㄉ手一起走下去。",
    ],
    closing: "永遠愛妳ㄉ，",
    signature: "蕭煜詮",
    postscript: "P.S. 往下滑還有一個兩周年小彩蛋，記得去刮開它 ✨",
  },

  // 【7】兩周年秘密彩蛋（默契快問快答 ＋ 必中賓果 ＋ 盲盒兌換券 ＋ 暗房顯影）
  surprise: {
    sectionEyebrow: "POST-CREDITS SCENE · 片尾豪華彩蛋",
    sectionTitle: "解鎖妳的兩周年專屬彩蛋",
    subtitle: "先通過默契小考驗領取金幣，就能刮開九宮格頭獎、4 張盲盒兌換券與暗房隱藏底片！",

    // (A) 默契快問快答（答對解鎖金幣，題目與答案皆可自由修改）
    quiz: {
      title: "領取刮刮卡金幣前，先考考妳的默契 ✨",
      questions: [
        {
          question: "我們第一次見面是哪一天？",
          options: ["12 月 6 日", "12 月 14 日", "12 月 24 日"],
          answerIndex: 1,
          wrongHint: "再想一下喔～提示：就在 12 月中旬的那一天！",
        },
        {
          question: "我們最想再去的地方是哪裡？",
          options: ["泰國", "法國", "冰島"],
          answerIndex: 0,
          wrongHint: "提示：泰奶、美食跟 05A 底片裡滿滿的回憶！",
        },
        {
          question: "我們這兩年最常不分時間場合做的事是？",
          options: ["一起看書", "一直抱抱親親", "清晨健身"],
          answerIndex: 1,
          wrongHint: "嘿嘿，999+ 次的那件事啦～",
        },
      ],
    },

    // (B) 必中 3x3 台彩賓果刮刮樂（刮出 3 個相同「✦」連線即中頭獎）
    bingo: {
      ruleText: "刮開下方 9 格金箔，只要連成一條「💍」直線（100% 必中），就能解鎖兩周年頭獎！",
      // 3x3 格子內容（索引 0~8，預設對角線 0, 4, 8 為中獎連線）
      cells: [
        { icon: "💍", label: "頭獎連線", win: true },
        { icon: "🍜", label: "宵夜破戒", win: false },
        { icon: "✈️", label: "泰國回憶", win: false },
        { icon: "📸", label: "專屬攝影", win: false },
        { icon: "💍", label: "頭獎連線", win: true },
        { icon: "🧸", label: "抱抱無限", win: false },
        { icon: "🎬", label: "專屬放映", win: false },
        { icon: "💐", label: "浪漫加倍", win: false },
        { icon: "💍", label: "頭獎連線", win: true },
      ],
      ticketTag: "VIP JACKPOT · 2ND ANNIVERSARY",
      revealTitle: "曼谷自由行 ✈️",
      revealDetails: [
        { label: "DATE", value: "日期未定" },
        { label: "MISSION", value: "探索更多美食跟沒去過的地方" },
        { label: "LOCATION", value: "曼谷 Bangkok" },
      ],
      revealNote: "憑此票根可無限次兌換：一個大大的擁抱與整趟旅程的專屬攝影服務。",
    },

    // (C) 盲盒情侶兌換券（每張可單獨刮開並下載保存）
    coupons: [
      {
        code: "COUPON 01",
        tag: "MIDNIGHT PASS",
        title: "宵夜破戒專屬司機券",
        desc: "不管半夜幾點想吃鹽酥雞、拉麵或甜點，出示此券立即騎車去吃或點外送！",
        valid: "有效期限：永遠有效",
      },
      {
        code: "COUPON 02",
        tag: "PEACE CARD",
        title: "無條件撒嬌休戰卡",
        desc: "有點小不開心時掏出這張，立刻停戰＋原地抱抱 10 分鐘外加飲料一杯。",
        valid: "有效期限：無限次補發",
      },
      {
        code: "COUPON 03",
        tag: "SHOPPING PASS",
        title: "買想要東西ㄉ兌換券",
        desc: "不管是觀望很久的衣服、飾品、可愛小物還是任何心頭好，出示此券直接幫妳結帳帶回家！",
        valid: "有效期限：兩周年起永久生效",
      },
      {
        code: "COUPON 04",
        tag: "TRAVEL PASS",
        title: "想去地方兌換券",
        desc: "不管妳突然想去海邊看日落、衝外縣市吃美食還是來場說走就走的小旅行，出示此券立刻安排出發！",
        valid: "有效期限：隨時可兌換",
      },
    ],

    // (D) 暗房顯影隱藏照片刮刮卡（可換成她還沒看過的秘密合照或餐廳預告圖）
    darkroom: {
      eyebrow: "DARKROOM DEVELOPER · 35MM",
      hint: "用手指或滑鼠塗抹下方暗房顯影液，親手洗出這張未公開底片",
      image: "photos/darkroom-secret.jpg",
      caption: "這兩年最喜歡的畫面，永遠是妳在我身邊笑得這麼開心的樣子。",
      secretCode: "SECRET FRAME · 730 DAYS",
    },
  },

  // 【8】第三年互動留念（時光膠囊 ＋ 願望清單 ＋ 觀影簽名證書）
  chapter3: {
    sectionEyebrow: "CHAPTER III · 寫給我們的第三年",
    sectionTitle: "留下只屬於今天的痕跡",
    subtitle: "寫一封給明年今天的時光膠囊、勾選我們的第三年願望，再簽下妳的觀影紀念！",
    capsulePlaceholder: "寫給 2027 年 12 月 6 日的我們：明年這時候希望我們已經去了曼谷、依然每天抱抱親親...",
    wishlist: [
      "再去一次曼谷自由行，把上次沒吃到的美食補齊 ✈️",
      "一起衝一場兩天一夜的音樂祭 🎸",
      "冬天再去烏來泡一次暖呼呼的溫泉 ♨️",
      "考完試／忙完後去吃一頓不看價錢的大餐 🍽️",
      "一起拍一組正式的情侶底片寫真 📸",
      "去一個我們兩個人都還沒去過的新城市 🗺️",
    ],
  },

  // 【9】頁尾字幕
  footer: {
    quote: "“In all the world, there is no heart for me like yours.”",
    credit: "DIRECTED & PRODUCED WITH LOVE · EST. 2024",
  },
};
