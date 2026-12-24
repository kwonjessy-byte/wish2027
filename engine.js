// =================================================
// engine.js · 10개국어 음성 + 저작권 프리 캐롤/민요 10곡 + AI 자유대화 + 2027 소원 시스템
// =================================================
const WORLD_SPOTS = [
  { id:'kr', flag:'🇰🇷', name:'정동진', country:'한국', lat:37.69, lon:129.03, lang:'ko-KR', langName:'한국어',
    outfit:'까만 롱패딩 + 빨간 목도리 + 하얀 비니', ceremony:'동해 바다 향해 소원 외치기 & 붉은 해돋이',
    songName:'전통 아리랑 오르골 & 새해 타종', missionLabel:'🕊️ 갈매기에게 먹이 주기',
    npc:{ name:'박 역장님', badge:'정동진', greet:'안녕하세요! 새해 복 많이 받으세요! 2027년 첫 해돋이 보러 오셨군요!', greetRd:'안-녕하세요! 새해 복 많이 받으세요!', greetKo:'한국어 새해 첫인사!',
      carolAsk:'해가 뜨기 전에 우리나라 아리랑 오르골 선율 한번 들어보실래요?', carolRd:'아리랑 오르골 선율 들어보실래요?', carolKo:'한국 전통 아리랑 오르골 감상!',
      wishLine:'2027년엔 우리 모두 건강하고 웃을 일만 가득하길 빌어요!', wishRd:'2027년엔 건강하고 웃을 일만 가득하길!', wishKo:'역장님의 2027년 소원',
      q:'동해 바다에서 새해 첫인사로 가장 따뜻한 말은 무엇일까요?',
      opts:[{nat:'새해 복 많이 받으세요! 소원 이루어지길!',rd:'새해 복 많이 받으세요!',ko:'따뜻한 새해 인사!',ok:true},{nat:'메리 추석입니다!',rd:'메리 추석!',ko:'계절이 달라요!'},{nat:'안녕히 주무세요!',rd:'안녕히 주무세요!',ko:'아침 해돋이예요!'}] }
  },
  { id:'us', flag:'🇺🇸', name:'뉴욕 타임스퀘어', country:'미국', lat:40.76, lon:-73.98, lang:'en-US', langName:'영어',
    outfit:'루돌프 못생긴 크리스마스 니트 + 털 귀마개', ceremony:'5·4·3·2·1 볼 드롭 카운트다운 & 불꽃놀이!',
    songName:'Jingle Bells (징글벨) 오르골', missionLabel:'🐶 브루클린 강아지 쓰다듬기',
    npc:{ name:'Emma (엠마)', badge:'뉴요커', greet:'Merry Christmas! Happy New Year 2027! Welcome to Times Square!', greetRd:'메리 크리스마스! 해피 뉴 이어 2027!', greetKo:'메리 크리스마스! 2027 새해 복 많이 받으세요! 타임스퀘어에 온 걸 환영해요!',
      carolAsk:'Would you like to listen to our classic Christmas carol, Jingle Bells?', carolRd:'우쥬 라이크 투 리슨 투 징글벨스?', carolKo:'우리나라 대표 캐롤 징글벨 한번 들어볼래요?',
      wishLine:'My 2027 wish is peace, joy, and bright dreams for everyone!', wishRd:'마이 2027 위시 이즈 피스 앤 조이!', wishKo:'내 2027년 소원은 모두의 평화와 기쁨, 빛나는 꿈이에요!',
      q:'타임스퀘어 카운트다운이 끝나고 외치는 새해 인사는?',
      opts:[{nat:'Happy New Year 2027! May all your wishes come true!',rd:'해피 뉴 이어 2027! 메이 올 유어 위시스 컴 트루!',ko:'2027 새해 복 많이 받으세요! 모든 소원이 이루어지길!',ok:true},{nat:'Good night, see you tomorrow!',rd:'굿 나잇!',ko:'잘 자요 내일 봐요!'},{nat:'Where is the subway?',rd:'웨어 이즈 더 서브웨이?',ko:'지하철이 어디예요?'}] }
  },
  { id:'pe', flag:'🇵🇪', name:'마추픽추', country:'페루', lat:-13.16, lon:-72.54, lang:'es-ES', langName:'스페인어',
    outfit:'알록달록 안데스 전통 판초 + 출로 모자', ceremony:'태양의 문에서 잉카 햇살 맞으며 소원 빌기',
    songName:'El Cóndor Pasa (철새는 날아가고) 팬플루트', missionLabel:'🦙 복슬복슬 알파카 쓰다듬기',
    npc:{ name:'Mateo (마테오)', badge:'안데스', greet:'¡Hola! ¡Feliz Navidad y Feliz Año Nuevo!', greetRd:'올라! 펠리스 나비다드 이 펠리스 아뇨 누에보!', greetKo:'안녕! 메리 크리스마스 그리고 새해 복 많이 받으세요!',
      carolAsk:'¿Quieres escuchar la flauta andina, El Cóndor Pasa?', carolRd:'끼에레스 에스쿠차르 엘 콘도르 파사?', carolKo:'안데스 팬플루트 명곡 철새는 날아가고를 들어볼래요?',
      wishLine:'¡Que el sol de los Andes cumpla todos tus deseos en 2027!', wishRd:'께 엘 솔 델 로스 안데스 꿈플라 뚜스 데세오스!', wishKo:'안데스의 태양이 2027년 당신의 모든 소원을 이뤄주길!',
      q:'스페인어로 "메리 크리스마스 & 새해 복 많이 받으세요!"는?',
      opts:[{nat:'¡Feliz Navidad y Feliz Año Nuevo 2027!',rd:'펠리스 나비다드 이 펠리스 아뇨 누에보!',ko:'메리 크리스마스 & 2027 새해 복 많이 받으세요!',ok:true},{nat:'¡Buenas noches!',rd:'부에나스 노체스!',ko:'안녕히 주무세요!'},{nat:'¿Cuánto cuesta?',rd:'꾸안또 꾸에스타?',ko:'얼마예요?'}] }
  },
  { id:'tw', flag:'🇹🇼', name:'아리산 운해', country:'대만', lat:23.51, lon:120.80, lang:'zh-TW', langName:'대만어',
    outfit:'화이트 크로셰 버킷햇 + 베이지 플리스 + 스카프', ceremony:'소원 적은 붉은 천등(天燈) 하늘로 날리기!',
    songName:'望春風 (망춘풍) 오르골', missionLabel:'🍵 따뜻한 아리산 우롱차 마시기',
    npc:{ name:'小明 (샤오밍)', badge:'아리산', greet:'你好！聖誕快樂！新年快樂！阿里山的日出超美！', greetRd:'니하오! 성딴 콰일러! 신니엔 콰일러! 아리산 더 르추 차오 메이!', greetKo:'안녕하세요! 메리 크리스마스! 새해 복 많이 받으세요! 아리산 일출 정말 예쁘죠!',
      carolAsk:'要不要聽聽台灣最溫柔的經典老歌「望春風」？', carolRd:'야오부야오 팅팅 타이완 쭈이 원러우 더 왕춘펑?', carolKo:'대만의 가장 따뜻한 전통 명곡 망춘풍 오르골 들어볼래요?',
      wishLine:'祝你2027年願望成真，平安健康！', wishRd:'주 니 2027니엔 위엔왕 청전, 핑안 찌엔캉!', wishKo:'2027년 소원 성취하고 평안·건강하시길 빌어요!',
      q:'대만어로 "새해 복 많이 받으세요! 소원 성취하세요!"는?',
      opts:[{nat:'新年快樂！祝你願望成真！',rd:'신니엔 콰일러! 주 니 위엔왕 청전!',ko:'새해 복 많이 받으세요! 소원 성취하세요!',ok:true},{nat:'不要香菜謝謝！',rd:'부야오 샹차이 시에시에!',ko:'고수 빼주세요 감사합니다!'},{nat:'請問幾點？',rd:'칭원 지디엔?',ko:'몇 시예요?'}] }
  },
  { id:'ch', flag:'🇨🇭', name:'융프라우 알프스', country:'스위스', lat:46.55, lon:7.98, lang:'de-DE', langName:'독일어',
    outfit:'눈꽃 노르딕 겨울 니트 + 빨간 방울 모자', ceremony:'핑크빛 설산 향해 메아리 외치고 촛불 켜기',
    songName:'Stille Nacht (고요한 밤) 차임벨', missionLabel:'⛄ 알프스 눈사람 완성하기',
    npc:{ name:'Hans (한스)', badge:'알프스', greet:'Hallo! Frohe Weihnachten und ein frohes neues Jahr!', greetRd:'할로! 프로에 바이나흐텐 운트 아인 프로에스 노이에스 야르!', greetKo:'안녕! 메리 크리스마스 그리고 행복한 새해 되세요!',
      carolAsk:'Möchtest du das Weihnachtslied "Stille Nacht" hören?', carolRd:'뫼히테스트 두 스틸레 나흐트 회렌?', carolKo:'알프스에서 탄생한 캐롤 "고요한 밤 거룩한 밤" 들어볼래요?',
      wishLine:'Ich wünsche dir Glück und Gesundheit für 2027!', wishRd:'이히 뷘셰 디어 글뤽 운트 게준트하이트!', wishKo:'2027년 당신에게 행운과 건강이 함께하길 빌어요!',
      q:'독일어로 "메리 크리스마스, 행복한 새해!"는?',
      opts:[{nat:'Frohe Weihnachten und frohes neues Jahr!',rd:'프로에 바이나흐텐 운트 프로에스 노이에스 야르!',ko:'메리 크리스마스, 새해 복 많이 받으세요!',ok:true},{nat:'Entschuldigung!',rd:'엔슐디궁!',ko:'실례합니다!'},{nat:'Ich habe Hunger!',rd:'이히 하베 훙어!',ko:'배고파요!'}] }
  },
  { id:'fr', flag:'🇫🇷', name:'파리 몽마르트르', country:'프랑스', lat:48.88, lon:2.34, lang:'fr-FR', langName:'프랑스어',
    outfit:'버건디 베레모 + 카멜 울 롱코트 + 머플러', ceremony:'성당 앞 봉헌초 켜고 감동 2027 소원 빌기',
    songName:'Les Anges dans nos campagnes (천사들의 노래가)', missionLabel:'🎨 거리 화가 초상화 받기',
    npc:{ name:'Chloé (클로에)', badge:'파리', greet:'Bonjour! Joyeux Noël et Bonne Année 2027!', greetRd:'봉주르! 주아유 노엘 에 본 아네 2027!', greetKo:'안녕하세요! 메리 크리스마스 그리고 2027 새해 복 많이 받으세요!',
      carolAsk:'Veux-tu écouter un chant de Noël français?', carolRd:'뵈 튀 에꾸떼 앙 샹 드 노엘 프랑세?', carolKo:'프랑스 전통 크리스마스 캐롤 들어볼래요?',
      wishLine:'Fais un vœu devant Paris, que ton rêve brille en 2027!', wishRd:'페 앙 뵈 드방 파리!', wishKo:'파리 앞에서 소원을 빌어요, 2027년 당신의 꿈이 빛나길!',
      q:'프랑스어로 "메리 크리스마스 & 새해 복 많이 받으세요!"는?',
      opts:[{nat:'Joyeux Noël et Bonne Année 2027!',rd:'주아유 노엘 에 본 아네 2027!',ko:'메리 크리스마스 & 2027 새해 복 많이 받으세요!',ok:true},{nat:'Un café, s’il vous plaît!',rd:'앙 카페, 실 부 플레!',ko:'커피 한 잔 주세요!'},{nat:'Au revoir!',rd:'오 르부아르!',ko:'안녕히 가세요!'}] }
  },
  { id:'gr', flag:'🇬🇷', name:'산토리니 이아', country:'그리스', lat:36.46, lon:25.37, lang:'el-GR', langName:'그리스어',
    outfit:'하얀 리넨 원피스 + 파란 리본 밀짚모자', ceremony:'하얀 종탑의 종(Bell)을 댕~ 울리며 소원!',
    songName:'지중해 어쿠스틱 기타 선율', missionLabel:'🏊 에게해 절벽 바다 수영하기!',
    npc:{ name:'Nikos (니코스)', badge:'산토리니', greet:'Γεια σου! Καλά Χριστούγεννα και Καλή Χρονιά!', greetRd:'야수! 칼라 크리스투게나 케 칼리 흐로니아!', greetKo:'안녕! 메리 크리스마스 그리고 새해 복 많이 받으세요!',
      carolAsk:'Θέλεις να ακούσεις μουσική του Αιγαίου;', carolRd:'텔리스 나 아쿠시스 무시끼 투 에게우?', carolKo:'청량한 에게해 기타 선율을 들어볼래요?',
      wishLine:'Εύχομαι το 2027 να είναι φωτεινό σαν το Αιγαίο!', wishRd:'에프호메 토 2027 나 이네 포티노!', wishKo:'2027년이 에게해처럼 환하게 빛나길 빌어요!',
      q:'그리스어로 "새해 복 많이 받으세요!"는?',
      opts:[{nat:'Καλή Χρονιά! Ευχαριστώ!',rd:'칼리 흐로니아! 에프하리스토!',ko:'새해 복 많이 받으세요! 감사합니다!',ok:true},{nat:'Καληνύχτα!',rd:'칼리니흐타!',ko:'안녕히 주무세요!'},{nat:'Νερό παρακαλώ!',rd:'네로 파라칼로!',ko:'물 좀 주세요!'}] }
  },
  { id:'tr', flag:'🇹🇷', name:'카파도키아', country:'튀르키예', lat:38.64, lon:34.83, lang:'tr-TR', langName:'튀르키예어',
    outfit:'테라코타 보헤미안 숄 가디건 + 브라운 부츠', ceremony:'파란 악마의 눈 부적 걸고 열기구 새벽 소원!',
    songName:'Üsküdar’a Gider İken 전통 선율', missionLabel:'🐈 카파도키아 길고양이 쓰다듬기',
    npc:{ name:'Emre (엠레)', badge:'카파도키아', greet:'Merhaba! Mutlu Noeller ve Mutlu Yıllar 2027!', greetRd:'메르하바! 무틀루 노엘레르 베 무틀루 일라르!', greetKo:'안녕하세요! 메리 크리스마스 그리고 2027 새해 복 많이 받으세요!',
      carolAsk:'Geleneksel Türk müziğini dinlemek ister misin?', carolRd:'겔레넥셀 튀르크 뮤지이니 딘레멕 이스떼르 미신?', carolKo:'신비로운 튀르키예 전통 멜로디를 들어볼래요?',
      wishLine:'2027 yılında bütün dileklerin gerçek olsun!', wishRd:'2027 일른따 뷔튄 딜렉레린 게르첵 올순!', wishKo:'2027년에 당신의 모든 소원이 현실이 되기를!',
      q:'튀르키예어로 "새해 복 많이 받으세요! 소원이 이루어지길!"은?',
      opts:[{nat:'Mutlu Yıllar! Dileğin gerçek olsun!',rd:'무틀루 일라르! 딜레인 게르첵 올순!',ko:'새해 복 많이 받으세요! 소원이 이루어지길!',ok:true},{nat:'Bir çay lütfen!',rd:'비르 차이 뤼트펜!',ko:'홍차 한 잔 주세요!'},{nat:'Güle güle!',rd:'귈레 귈레!',ko:'안녕히 가세요!'}] }
  },
  { id:'jp', flag:'🇯🇵', name:'후지산 오층탑', country:'일본', lat:35.50, lon:138.80, lang:'ja-JP', langName:'일본어',
    outfit:'꽃무늬 겨울 기모노 + 진남색 하오리 코트', ceremony:'박수 두 번(짝! 짝!) 치고 에마 소원패 걸기',
    songName:'さくら (사쿠라) 정월 고토 선율', missionLabel:'🐕 귀여운 시바견 쓰다듬기',
    npc:{ name:'結衣 (유이)', badge:'후지산', greet:'こんにちは！メリークリスマス！あけましておめでとうございます！', greetRd:'곤니치와! 메리 크리스마스! 아케마시테 오메데토 고자이마스!', greetKo:'안녕하세요! 메리 크리스마스! 새해 복 많이 받으세요!',
      carolAsk:'日本の伝統的なお正月のメロディを聴きますか？', carolRd:'니혼노 덴토테키나 오쇼가츠노 메로디오 키키마스카?', carolKo:'일본 전통 정월 고토 멜로디를 들어보실래요?',
      wishLine:'2027年、あなたの願いが叶いますように！', wishRd:'2027넨, 아나타노 네가이가 카나이마스요니!', wishKo:'2027년, 당신의 소원이 꼭 이루어지기를!',
      q:'일본어로 "새해 복 많이 받으세요!"는?',
      opts:[{nat:'あけましておめでとうございます！',rd:'아케마시테 오메데토 고자이마스!',ko:'새해 복 많이 받으세요!',ok:true},{nat:'いただきます！',rd:'이타다키마스!',ko:'잘 먹겠습니다!'},{nat:'おやすみなさい！',rd:'오야스미나사이!',ko:'안녕히 주무세요!'}] }
  },
  { id:'id', flag:'🇮🇩', name:'발리 천국의 문', country:'인도네시아', lat:-8.39, lon:115.63, lang:'id-ID', langName:'인도네시아어',
    outfit:'코랄 트로피컬 탑 + 전통 바틱 사롱 + 꽃핀', ceremony:'물 위에 꽃잎과 촛불(차낭 사리) 띄우기!',
    songName:'발리 전통 가믈란 명상 선율', missionLabel:'🏊 열대 에메랄드 바다 수영하기!',
    npc:{ name:'Agung (아궁)', badge:'발리', greet:'Halo! Selamat Natal dan Selamat Tahun Baru 2027!', greetRd:'할로! 슬라맛 나탈 단 슬라맛 따훈 바루 2027!', greetKo:'안녕! 메리 크리스마스 그리고 2027 새해 복 많이 받으세요!',
      carolAsk:'Mau dengar musik tradisional Gamelan Bali yang damai?', carolRd:'마우 등아르 무식 가믈란 발리 양 다마이?', carolKo:'평화로운 발리 전통 가믈란 선율을 들어볼래요?',
      wishLine:'Semoga semua harapanmu di tahun 2027 terkabul!', wishRd:'스모가 스무아 하라판무 떼르까불!', wishKo:'2027년 당신의 모든 소망이 이루어지길!',
      q:'인도네시아어로 "메리 크리스마스 & 새해 복 많이 받으세요!"는?',
      opts:[{nat:'Selamat Natal dan Selamat Tahun Baru!',rd:'슬라맛 나탈 단 슬라맛 따훈 바루!',ko:'메리 크리스마스 & 새해 복 많이 받으세요!',ok:true},{nat:'Terima kasih!',rd:'떼리마 까시!',ko:'감사합니다!'},{nat:'Sampai jumpa!',rd:'삼파이 줌파!',ko:'또 만나요!'}] }
  }
];

function getSpot(id) { return WORLD_SPOTS.find(s => s.id === id) || WORLD_SPOTS[0]; }

// =================================================
// 🎵 10개국 저작권 프리 오르골·캐롤·전통 멜로디 신시사이저
// =================================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null, musicOn = false, musicTimer = null, musicStep = 0;

const MELODIES = {
  kr: { wave:'sine', notes:[[392,0.45],[440,0.45],[392,0.3],[440,0.15],[523,0.45],[587,0.45],[659,0.6],[587,0.3],[523,0.45],[440,0.45],[392,0.75]] }, // 아리랑
  us: { wave:'triangle', notes:[[659,0.22],[659,0.22],[659,0.44],[659,0.22],[659,0.22],[659,0.44],[659,0.22],[784,0.22],[523,0.32],[587,0.14],[659,0.7],[698,0.22],[698,0.22],[698,0.32],[698,0.14],[698,0.22],[659,0.22],[659,0.22],[659,0.22],[587,0.22],[587,0.22],[659,0.22],[587,0.44],[784,0.44]] }, // Jingle Bells
  pe: { wave:'sine', notes:[[330,0.25],[440,0.35],[494,0.2],[523,0.35],[587,0.2],[659,0.6],[784,0.35],[659,0.65],[587,0.35],[523,0.45],[440,0.7]] }, // El Condor Pasa
  tw: { wave:'sine', notes:[[392,0.35],[440,0.2],[523,0.45],[587,0.35],[659,0.45],[587,0.2],[523,0.45],[440,0.35],[392,0.55],[440,0.35],[523,0.65]] }, // 望春風 감성
  ch: { wave:'sine', notes:[[392,0.45],[440,0.18],[392,0.35],[330,0.75],[392,0.45],[440,0.18],[392,0.35],[330,0.75],[587,0.55],[587,0.3],[494,0.75],[523,0.55],[523,0.3],[392,0.75]] }, // Stille Nacht
  fr: { wave:'triangle', notes:[[587,0.3],[587,0.3],[587,0.3],[698,0.45],[659,0.2],[587,0.45],[587,0.3],[523,0.3],[587,0.3],[698,0.45],[587,0.65]] }, // Les Anges
  gr: { wave:'triangle', notes:[[440,0.28],[523,0.28],[587,0.28],[659,0.45],[587,0.28],[523,0.28],[494,0.45],[440,0.55]] },
  tr: { wave:'triangle', notes:[[440,0.3],[494,0.3],[523,0.3],[587,0.45],[523,0.25],[494,0.25],[440,0.35],[415,0.35],[440,0.6]] },
  jp: { wave:'sine', notes:[[440,0.45],[440,0.45],[494,0.75],[440,0.45],[440,0.45],[494,0.75],[440,0.35],[494,0.35],[523,0.35],[494,0.35],[440,0.35],[494,0.25],[440,0.25],[349,0.75]] }, // Sakura
  id: { wave:'sine', notes:[[523,0.3],[659,0.3],[784,0.3],[988,0.45],[784,0.3],[659,0.3],[587,0.45],[523,0.6]] } // Gamelan
};

function unlockAudio() {
  if (!actx) actx = new AudioCtx(); if (actx.state === 'suspended') actx.resume();
  if ('speechSynthesis' in window) try { const w = new SpeechSynthesisUtterance(''); w.volume = 0; speechSynthesis.speak(w); } catch (e) {}
}
function playTone(freq, dur, wave = 'sine', vol = 0.09) {
  if (!actx) actx = new AudioCtx(); if (actx.state === 'suspended') actx.resume();
  const now = actx.currentTime;
  [1, 2].forEach((m, i) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = i === 0 ? wave : 'sine'; o.frequency.setValueAtTime(freq * m, now);
    g.gain.setValueAtTime(i === 0 ? vol : vol * 0.25, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.5);
    o.connect(g); g.connect(actx.destination); o.start(now); o.stop(now + dur + 0.55);
  });
}
function playSfx(type) {
  if (!actx) actx = new AudioCtx(); if (actx.state === 'suspended') actx.resume();
  const now = actx.currentTime;
  if (type === 'select') playTone(587, 0.12, 'triangle', 0.08);
  else if (type === 'jump') playTone(392, 0.12, 'sine', 0.07);
  else if (type === 'wrong') playTone(220, 0.18, 'triangle', 0.08);
  else if (type === 'good') { [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.16, 'triangle', 0.09), i * 85)); }
  else if (type === 'bell') { playTone(523, 1.4, 'sine', 0.14); playTone(1046, 0.9, 'triangle', 0.06); }
  else if (type === 'fanfare') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'triangle', 0.11), i * 110)); }
}
function startCityMusic(spotId) {
  unlockAudio(); stopCityMusic(); musicOn = true; musicStep = 0;
  const btn = document.getElementById('music-btn'); if (btn) { btn.classList.add('on'); btn.textContent = '🔊 음악 ON'; }
  const m = MELODIES[spotId] || MELODIES.us;
  const tick = () => {
    if (!musicOn) return;
    const [f, d] = m.notes[musicStep % m.notes.length];
    playTone(f, d, m.wave, 0.075); musicStep++;
    musicTimer = setTimeout(tick, d * 950);
  };
  tick();
}
function stopCityMusic() {
  musicOn = false; clearTimeout(musicTimer);
  const btn = document.getElementById('music-btn'); if (btn) { btn.classList.remove('on'); btn.textContent = '🎵 캐롤/음악'; }
}
function toggleCityMusic() { if (musicOn) stopCityMusic(); else if (currentSpot) startCityMusic(currentSpot.id); }

// =================================================
// 🗣️ 10개국어 Web Speech 엔진 (속도 조절 + 끊김 방지!)
// =================================================
const SPEEDS = [{ m: 0.78, l: '🐢 느리게' }, { m: 0.58, l: '🐌 아주느림' }, { m: 1.0, l: '⚡ 보통' }];
let speedIdx = 0, speechSeq = 0, speechTimer = null, cachedVoices = [];
if ('speechSynthesis' in window) { const lv = () => { cachedVoices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; }
function toggleSpeed() { speedIdx = (speedIdx + 1) % SPEEDS.length; playSfx('select'); document.getElementById('speed-btn').textContent = SPEEDS[speedIdx].l; showToast(`🔊 말하기 속도: ${SPEEDS[speedIdx].l}`); }
function stopSpeech() { speechSeq++; clearTimeout(speechTimer); if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} }
function speakLang(text, langCode, onDone = null) {
  stopSpeech(); const seq = speechSeq; let done = false;
  const fin = () => { if (done || seq !== speechSeq) return; done = true; clearTimeout(speechTimer); if (onDone) onDone(); };
  if (!('speechSynthesis' in window) || !text) { speechTimer = setTimeout(fin, 900); return; }
  const u = new SpeechSynthesisUtterance(text); u.lang = langCode; u.rate = SPEEDS[speedIdx].m;
  const vs = cachedVoices.length ? cachedVoices : speechSynthesis.getVoices();
  const v = vs.find(x => x.lang.toLowerCase() === langCode.toLowerCase()) || vs.find(x => x.lang.toLowerCase().startsWith(langCode.slice(0, 2)));
  if (v) u.voice = v;
  window._utt = u; u.onend = () => setTimeout(fin, 260); u.onerror = () => setTimeout(fin, 300);
  speechTimer = setTimeout(fin, Math.max(2500, text.length * 240 + 1300));
  try { speechSynthesis.speak(u); } catch (e) { fin(); }
}

// =================================================
// 💾 저장 상태 & 프로필 & 2027 소원 타임캡슐
// =================================================
const SAVE_KEY = 'wish2027_v1', AI_KEY_STORE = 'taiwan_gemini_api_key'; // 대만 게임과 AI 키 자동 공유!!
const State = { nick: '제씨', wishMode: 'one', globalWish: '2027년엔 건강하고 행복한 여행이 가득하길!', score: 0, spots: {} };
WORLD_SPOTS.forEach(s => { State.spots[s.id] = { talked: false, mission: false, wished: false, wishText: '' }; });

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d.nick) State.nick = d.nick; if (d.wishMode) State.wishMode = d.wishMode;
      if (d.globalWish) State.globalWish = d.globalWish; if (typeof d.score === 'number') State.score = d.score;
      WORLD_SPOTS.forEach(s => { if (d.spots && d.spots[s.id]) State.spots[s.id] = Object.assign(State.spots[s.id], d.spots[s.id]); });
    }
  } catch (e) {}
  document.getElementById('nick-input').value = State.nick;
  document.getElementById('global-wish-input').value = State.globalWish;
  setWishMode(State.wishMode, true);
  refreshTitleUI();
}
function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(State)); } catch (e) {} refreshTitleUI(); }
function saveProfile() {
  State.nick = (document.getElementById('nick-input').value || '').trim() || '제씨';
  State.globalWish = (document.getElementById('global-wish-input').value || '').trim() || '2027년엔 건강하고 행복하길!';
  saveState();
}
function setWishMode(mode, silent = false) {
  State.wishMode = mode;
  document.getElementById('mode-one').classList.toggle('active', mode === 'one');
  document.getElementById('mode-many').classList.toggle('active', mode === 'many');
  if (!silent) { playSfx('select'); saveState(); }
}

let selectedSpotId = 'kr', currentSpot = null, inChat = false, showKo = true, aiMode = false, aiBusy = false, aiHist = [];

let toastT = null;
function showToast(msg) { const el = document.getElementById('pop-toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200); }
function addScore(pts, label = '') { State.score += pts; const d = document.createElement('div'); d.className = 'score-pop'; d.textContent = `+${pts}점! ${label}`; document.body.appendChild(d); setTimeout(() => d.remove(), 1300); saveState(); updateHud(); }
function triggerFlash() { const fl = document.getElementById('flash-fx'); fl.style.opacity = '0.9'; playSfx('good'); setTimeout(() => fl.style.opacity = '0', 180); }

function refreshTitleUI() {
  document.getElementById('title-score').textContent = `⭐ ${State.score.toLocaleString()}점`;
  document.getElementById('title-ai-btn').textContent = getApiKey() ? '🤖 AI ON ✔' : '🤖 AI키';
  const dock = document.getElementById('country-dock'); dock.innerHTML = '';
  WORLD_SPOTS.forEach(s => {
    const p = State.spots[s.id], done = p.wished;
    const b = document.createElement('button');
    b.className = 'dock-btn' + (s.id === selectedSpotId ? ' active' : '') + (done ? ' done' : '');
    b.innerHTML = `<span>${s.flag} ${s.name}</span><span class="dock-st">${done ? '✨ 소원완료' : s.langName}</span>`;
    b.onclick = () => selectSpotOnGlobe(s.id);
    dock.appendChild(b);
  });
  const s = getSpot(selectedSpotId), p = State.spots[s.id];
  document.getElementById('cp-name').textContent = `${s.flag} ${s.name} (${s.country})`;
  document.getElementById('cp-lang').textContent = s.langName;
  document.getElementById('cp-outfit').textContent = `👗 의상: ${s.outfit}`;
  document.getElementById('cp-ceremony').textContent = `🕯️ 세레모니: ${s.ceremony}`;
  document.getElementById('cp-song').textContent = `🎵 음악: ${s.songName}`;
  document.getElementById('cp-go-btn').textContent = p.wished ? `✨ 다시 여행하기 (${s.name})` : `✈️ ${s.name}으로 출발하기!`;
}

function selectSpotOnGlobe(id) {
  selectedSpotId = id; playSfx('select'); refreshTitleUI();
  if (typeof focusGlobeOn === 'function') focusGlobeOn(getSpot(id));
}

function launchSelectedCity() {
  unlockAudio(); saveProfile(); playSfx('fanfare');
  currentSpot = getSpot(selectedSpotId);
  document.getElementById('title-ui').classList.add('hidden');
  document.getElementById('hud').classList.add('active');
  if (typeof enterSpot3D === 'function') enterSpot3D(currentSpot);
  updateHud();
  showToast(`${currentSpot.flag} ${currentSpot.name} 도착! 10m 위 전망대에 올라 2027 소원을 빌어보세요!`);
}
function returnToGlobe() {
  closeChat(); closeWishModal(); stopCityMusic(); stopSpeech(); playSfx('close');
  currentSpot = null;
  document.getElementById('hud').classList.remove('active');
  document.getElementById('title-ui').classList.remove('hidden');
  if (typeof showGlobe3D === 'function') showGlobe3D();
  refreshTitleUI();
}

function updateHud() {
  if (!currentSpot) return;
  const p = State.spots[currentSpot.id];
  document.getElementById('hud-city-name').textContent = `${currentSpot.flag} ${currentSpot.name}`;
  document.getElementById('hud-lang-done').textContent = p.talked ? '완료 ✔' : '0 / 1';
  document.getElementById('hud-lang-done').classList.toggle('done', p.talked);
  document.getElementById('hud-miss-done').textContent = p.mission ? '완료 ✔' : '0 / 1';
  document.getElementById('hud-miss-done').classList.toggle('done', p.mission);
  document.getElementById('hud-wish-done').textContent = p.wished ? '소원 완료 ✨' : '미완료';
  document.getElementById('hud-wish-done').classList.toggle('done', p.wished);
  document.getElementById('hud-score').textContent = `${State.score.toLocaleString()}점`;
  document.getElementById('loc-main').textContent = `${currentSpot.flag} ${currentSpot.name}`;
  document.getElementById('loc-sub').textContent = currentSpot.country + ' · ' + currentSpot.langName;

  const h = document.getElementById('goal-hint');
  if (!p.talked) h.textContent = `🗣️ 현지인 ${currentSpot.npc.name} 만나 새해 인사 나누기`;
  else if (!p.mission) h.textContent = `${currentSpot.missionLabel} 미션 완료하기 (+100점)`;
  else if (!p.wished) h.textContent = `🌅 10m 위 전망대 올라 2027 소원 세레모니 하기!`;
  else h.textContent = `✨ ${currentSpot.name} 2027 소원 완료! 다른 나라도 둘러보세요!`;
}

// =================================================
// 💬 다국어 대화창 & 캐롤 재생 & 무료 Gemini AI 자유대화
// =================================================
function toggleKo() { showKo = !showKo; document.getElementById('chat-window').classList.toggle('hide-ko', !showKo); document.getElementById('ko-toggle').textContent = showKo ? '자막 ON' : '자막 OFF'; }
function openChatWithLocal() {
  if (!currentSpot) return;
  inChat = true; aiMode = false; aiHist = []; playSfx('select');
  document.getElementById('chat-title').textContent = `${currentSpot.flag} ${currentSpot.npc.name} (${currentSpot.langName})`;
  document.getElementById('chat-log').innerHTML = ''; document.getElementById('chat-choices').innerHTML = '';
  document.getElementById('chat-choices').style.display = 'flex'; document.getElementById('ai-bar').classList.remove('active');
  document.getElementById('ai-toggle').classList.remove('active');
  document.getElementById('chat-window').classList.add('open');
  document.getElementById('action-btn').classList.remove('visible');
  if (typeof setMobileChatCam === 'function') setMobileChatCam(true);
  runLocalNode('start');
}
function closeChat() {
  if (!inChat) return; inChat = false; aiMode = false; stopSpeech(); playSfx('close');
  document.getElementById('chat-window').classList.remove('open');
  if (typeof setMobileChatCam === 'function') setMobileChatCam(false);
  updateHud();
}

function addChatBubble(who, sender, nat, rd, ko, langCode, onDone = null, speak = true) {
  const log = document.getElementById('chat-log'), w = document.createElement('div'), sNat = nat.replace(/'/g, "\\'");
  w.className = `b-wrap ${who}`;
  w.innerHTML = `<div class="b-who">${sender}</div><div class="bubble">
    <div class="b-top"><div class="b-nat">${nat}</div>${speak ? `<div class="b-tools"><button class="b-play" onclick="speakLang('${sNat}','${langCode}')">🔊</button></div>` : ''}</div>
    <div class="b-sub"><div class="b-read"><span class="lbl-tag lbl-read">발음</span>${rd}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ko}</div></div></div>`;
  log.appendChild(w); log.scrollTop = log.scrollHeight;
  if (speak) speakLang(nat, langCode, onDone); else if (onDone) onDone();
}

function showChoices(list, langCode) {
  const box = document.getElementById('chat-choices'); box.innerHTML = '';
  if (!list || !list.length) {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="r-nat">✨ 10m 전망대로 소원 빌러 가기!</span><span class="r-ko">대화 마치고 계속 탐험하기</span>`;
    b.onclick = closeChat; box.appendChild(b); return;
  }
  list.forEach(ch => {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="r-nat">${ch.nat}</span>${ch.rd ? `<span class="r-rd">발음: ${ch.rd}</span>` : ''}<span class="r-ko">뜻: ${ch.ko}</span>`;
    b.onclick = () => {
      playSfx(ch.wrong ? 'wrong' : 'select');
      box.innerHTML = `<div style="font-size:11px;color:#ffd166;">🔊 내 대답을 말하는 중...</div>`;
      addChatBubble('me', State.nick, ch.nat, ch.rd || ch.nat, ch.ko, langCode, () => {
        if (!inChat) return;
        if (ch.action) ch.action();
        if (ch.next) runLocalNode(ch.next);
      }, ch.speak !== false);
    };
    box.appendChild(b);
  });
}

function runLocalNode(node) {
  const s = currentSpot, n = s.npc, p = State.spots[s.id];
  const box = document.getElementById('chat-choices');
  box.innerHTML = `<div style="font-size:11px;color:#cbd5e1;">🔊 ${n.name}이(가) ${s.langName}로 말하는 중...</div>`;
  if (node === 'start') {
    addChatBubble('npc', n.name, n.greet, n.greetRd, n.greetKo, s.lang, () => {
      if (!inChat) return;
      showChoices([
        { nat: n.opts[0].nat, rd: n.opts[0].rd, ko: '인사하고 2027 소원 이야기 나누기!', next: 'carol' }
      ], s.lang);
    });
  } else if (node === 'carol') {
    addChatBubble('npc', n.name, n.carolAsk, n.carolRd, n.carolKo, s.lang, () => {
      if (!inChat) return;
      showChoices([
        { nat: '🎵 네! 이 나라 캐롤/노래 들려주세요!', rd: s.songName, ko: '캐롤 재생하며 퀴즈 풀기', speak: false, action: () => startCityMusic(s.id), next: 'wish_quiz' },
        { nat: '✨ 바로 새해 인사 퀴즈 풀어볼래요!', rd: '퀴즈 도전', ko: '현지어 새해 인사 배우기 (+100점)', speak: false, next: 'wish_quiz' }
      ], s.lang);
    });
  } else if (node === 'wish_quiz') {
    addChatBubble('npc', n.name, n.wishLine, n.wishRd, `${n.wishKo} — [퀴즈: ${n.q}]`, s.lang, () => {
      if (!inChat) return;
      showChoices(n.opts.map(o => ({
        nat: o.nat, rd: o.rd, ko: o.ko, wrong: !o.ok,
        action: () => { if (o.ok && !p.talked) { p.talked = true; addScore(100, `${s.langName} 새해 인사!`); playSfx('good'); } },
        next: o.ok ? 'done' : 'retry'
      })), s.lang);
    });
  } else if (node === 'retry') {
    addChatBubble('npc', n.name, n.opts[0].nat, n.opts[0].rd, `아깝네요! 정답은 "${n.opts[0].ko}"예요! 다시 따라 말해볼까요?`, s.lang, () => {
      if (!inChat) return;
      const o = n.opts[0];
      showChoices([{ nat: o.nat, rd: o.rd, ko: o.ko, action: () => { if (!p.talked) { p.talked = true; addScore(60, `${s.langName} 마스터!`); playSfx('good'); } }, next: 'done' }], s.lang);
    });
  } else if (node === 'done') {
    addChatBubble('npc', n.name, n.greet, n.greetRd, `최고예요! 이제 10m 전망대에 올라가 2027년 소원 세레모니를 해보세요!`, s.lang, () => { if (inChat) showChoices([], s.lang); });
  }
}

// 🤖 무료 Gemini AI 10개국 자유대화
function getApiKey() { try { return localStorage.getItem(AI_KEY_STORE) || ''; } catch (e) { return ''; } }
function openAiModal() { playSfx('select'); document.getElementById('ai-key-input').value = getApiKey(); document.getElementById('ai-modal').classList.add('open'); }
function closeAiModal() { playSfx('close'); document.getElementById('ai-modal').classList.remove('open'); }
function saveAiKey() { const k = (document.getElementById('ai-key-input').value || '').trim(); if (!k) return; try { localStorage.setItem(AI_KEY_STORE, k); } catch (e) {} playSfx('good'); closeAiModal(); refreshTitleUI(); showToast('🤖 무료 Gemini AI 키 저장 완료!'); }
function clearAiKey() { try { localStorage.removeItem(AI_KEY_STORE); } catch (e) {} document.getElementById('ai-key-input').value = ''; refreshTitleUI(); showToast('🗑️ 키 삭제됨'); }

function toggleAiMode() {
  if (!inChat) return; if (!aiMode && !getApiKey()) { openAiModal(); return; }
  aiMode = !aiMode; playSfx('select');
  document.getElementById('ai-toggle').classList.toggle('active', aiMode);
  document.getElementById('chat-choices').style.display = aiMode ? 'none' : 'flex';
  document.getElementById('ai-bar').classList.toggle('active', aiMode);
  if (aiMode) { renderAiChips(['2027년 소원이 뭐예요?', '이 나라 새해 음식 추천해 줘!', '하늘에 불꽃놀이 띄워줘!']); document.getElementById('ai-input').focus(); }
}
function renderAiChips(arr) {
  const w = document.getElementById('ai-chips'); w.innerHTML = '';
  arr.forEach(t => { const b = document.createElement('button'); b.className = 'ai-chip'; b.textContent = t; b.onclick = () => sendAiChat(t); w.appendChild(b); });
}
let cachedModel = null;
async function callGemini(key, prompt) {
  const models = cachedModel ? [cachedModel] : ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  for (const m of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.85 } })
    });
    if (res.ok) { cachedModel = m; const d = await res.json(), raw = d?.candidates?.[0]?.content?.parts?.[0]?.text || '', cl = raw.replace(/```json|```/gi, '').trim(), mt = cl.match(/\{[\s\S]*\}/); return JSON.parse(mt ? mt[0] : cl); }
  }
  throw new Error('API 호출 실패 (키를 확인해 주세요)');
}
async function sendAiChat(preset = null) {
  if (aiBusy || !inChat || !currentSpot) return;
  const key = getApiKey(); if (!key) { openAiModal(); return; }
  const inp = document.getElementById('ai-input'), txt = (preset || inp.value || '').trim(); if (!txt) return;
  inp.value = ''; aiBusy = true;
  addChatBubble('me', State.nick, txt, '내 질문', '현지인이 모국어로 대답해요!', 'ko-KR', null, false);
  const s = currentSpot, prompt = `당신은 ${s.country} ${s.name}의 현지인 ${s.npc.name}입니다. 한국인 여행자 "${State.nick}"의 말("${txt}")에 반드시 ${s.langName}로 짧고 따뜻하게 답하세요.\nJSON만 출력:\n{"nat":"${s.langName} 1~2문장","rd":"위 문장 전체 한국어 발음","ko":"자연스러운 한국어 뜻","fx":"불꽃놀이면 fireworks, 눈이면 snow, 아니면 none"}`;
  try {
    const r = await callGemini(key, prompt);
    addChatBubble('npc', `${s.npc.name} 🤖`, r.nat, r.rd, r.ko, s.lang);
    addScore(25, `${s.langName} AI 회화!`);
    if (r.fx === 'fireworks' && typeof spawnSkyFireworks === 'function') spawnSkyFireworks();
  } catch (e) { showToast(`⚠️ ${e.message}`); } finally { aiBusy = false; }
}

// =================================================
// 🕯️ 10m 전망대 2027 소원 세레모니 & 타임캡슐
// =================================================
function openWishModal() {
  if (!currentSpot) return;
  const s = currentSpot, p = State.spots[s.id];
  document.getElementById('wm-title').textContent = `${s.flag} ${s.name} · 2027년 소원 세레모니`;
  document.getElementById('wm-desc').innerHTML = `10m 위 절경에 도착했어요!<br><b>세레모니:</b> ${s.ceremony}`;
  document.getElementById('wm-input').value = p.wishText || (State.wishMode === 'one' ? State.globalWish : '');
  document.getElementById('wm-input').placeholder = '2027년 꼭 이루고 싶은 소원을 적어주세요!';
  document.getElementById('wish-modal').classList.add('open');
}
function closeWishModal() { document.getElementById('wish-modal').classList.remove('open'); }
function confirmWishCeremony() {
  if (!currentSpot) return;
  const txt = (document.getElementById('wm-input').value || '').trim() || State.globalWish;
  const s = currentSpot, p = State.spots[s.id];
  const isNew = !p.wished;
  p.wished = true; p.wishText = txt;
  closeWishModal();
  playSfx(s.id === 'gr' || s.id === 'kr' ? 'bell' : 'fanfare');
  if (typeof triggerSpotCeremony3D === 'function') triggerSpotCeremony3D(s.id);
  if (isNew) addScore(150, `${s.name} 2027 소원 완료!`);
  saveState(); updateHud();
  showToast(`✨ [${s.name}] "${txt}" — 2027년 소원이 하늘에 전해졌어요!`);
}

function openCapsuleModal() {
  playSfx('select');
  const cnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  document.getElementById('cap-summary').innerHTML = `<b>${State.nick}</b>님의 2027 세계 일출 순례 · <b>${cnt} / 10 명소 완료</b> · ⭐ ${State.score.toLocaleString()}점`;
  document.getElementById('cap-list').innerHTML = WORLD_SPOTS.map(s => {
    const p = State.spots[s.id];
    return `<div class="wish-item" style="border-color:${p.wished?'#4ade80':'#6b5944'};">
      <b>${s.flag} ${s.name} (${s.langName})</b> — ${p.wished ? '✨ 소원 완료' : '미방문'}<br>
      <span style="color:#ffe082;">"${p.wishText || '아직 소원을 빌지 않았어요'}"</span><br>
      <span style="font-size:10.5px;color:#bfe8f7;">새해 인사: ${s.npc.opts[0].nat} (${s.npc.opts[0].rd})</span>
    </div>`;
  }).join('');
  document.getElementById('capsule-modal').classList.add('open');
}
function closeCapsuleModal() { playSfx('close'); document.getElementById('capsule-modal').classList.remove('open'); }
function copyWishReport() {
  const cnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  const txt = `🌅 [2027 세계 10대 일출 소원 투어] ${State.nick}의 타임캡슐\n✨ 완료 명소: ${cnt}/10 | 🏆 총점: ${State.score.toLocaleString()}점\n🕯️ 2027 대표 소원: "${State.globalWish}"\n👉 나도 2027 소원 빌러 가기: ${location.href}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { playSfx('good'); showToast('📋 카톡 공유용 2027 소원 성적표 복사 완료!'); });
  else prompt('복사해서 친구들에게 공유해 보세요!', txt);
}

window.addEventListener('DOMContentLoaded', loadState);