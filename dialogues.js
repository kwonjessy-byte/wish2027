// =================================================
// dialogues.js (v3) · 10개국 × 3명 = 30명 NPC 다채로운 토픽 B1~B2 고급 회화
// =================================================
const WORLD_SPOTS = [
  {
    id:'kr', flag:'🇰🇷', name:'정동진', country:'한국', lat:37.69, lon:129.03,
    lang:'ko-KR', langName:'한국어', voice:'Kore',
    weatherTag:'🌅 여명 · 맑은 바닷바람', weatherType:'clear', isNight:false,
    songName:'전통 아리랑 오르골', missionLabel:'🍲 따뜻한 떡국 나눠주기',
    npcs:[
      {
        name:'박 역장님', badge:'정동진역', topic:'🏛️ 명소·역사',
        greet:'바다와 가장 가까운 간이역, 정동진에 잘 오셨습니다! 조선 시대 한양 광화문에서 정동쪽에 자리한 이곳에서 새해 첫 해를 맞으면 유독 가슴이 벅차오르죠.',
        greetRd:'바다와 가장 가까운 간이역, 정동진에 잘 오셨습니다!',
        greetKo:'정동진역의 지명 유래와 바다 앞 명소 소개',
        words:[{w:'간이역',r:'가니역',k:'작고 아담한 기차역'},{w:'정동쪽',r:'정동쪽',k:'정확히 동쪽 방향'},{w:'벅차오르다',r:'벅차오르다',k:'감동이 가슴 가득 차다'}],
        midAsk:'🏛️ 정동진역이 왜 이렇게 해돋이 명소로 유명해졌나요?',
        mid:'기차에서 내리자마자 백사장과 동해 수평선이 한눈에 펼쳐지거든요. 1995년 드라마 「모래시계」 이후로 전국에서 새 출발을 다짐하러 발길이 끊이지 않는답니다.',
        midRd:'기차에서 내리자마자 백사장과 동해 수평선이 한눈에 펼쳐지거든요.',
        midKo:'정동진이 대한민국 대표 해돋이 명소가 된 배경',
        midWords:[{w:'수평선',r:'수평선',k:'바다와 하늘이 맞닿아 보이는 선'},{w:'발길이 끊이지 않다',r:'발기리 끄니지 안타',k:'찾아오는 사람이 계속 이어지다'}],
        q:'정동진의 첫인상을 세련되고 감성적으로 표현하면?',
        opts:[
          {nat:'파도 소리와 기적 소리가 어우러져 정말 한 폭의 수채화 같아요!',rd:'파도 소리와 기적 소리가 어우러져 정말 한 폭의 수채화 같아요!',ko:'풍경과 소리의 조화를 감각적으로 표현',ok:true,words:[{w:'어우러지다',r:'어우러지다',k:'서로 자연스럽게 조화를 이루다'},{w:'한 폭의 수채화',r:'한 포긔 수채화',k:'그림처럼 아름다운 풍경'}]},
          {nat:'여기는 산속이라 바다가 전혀 보이지 않네요.',rd:'여기는 바다가 안 보이네요.',ko:'정동진은 바로 앞이 동해 바다예요!'},
          {nat:'지하철 환승 통로가 어디인가요?',rd:'지하철 환승 통로가 어디인가요?',ko:'여기는 동해안 기차역이에요!'}
        ]
      },
      {
        name:'김 사장님', badge:'붕어빵·떡국', topic:'🍲 길거리 음식',
        greet:'어이구, 손이 꽁꽁 얼었겠어요! 갓 구운 붕어빵이랑 달큰한 씨앗호떡, 그리고 따끈한 새해 떡국까지 김이 모락모락 올라오고 있어요!',
        greetRd:'갓 구운 붕어빵이랑 호떡, 따끈한 새해 떡국까지 준비됐어요!',
        greetKo:'겨울 해돋이 포장마차 상인의 정겨운 인사',
        words:[{w:'달큰하다',r:'달큰하다',k:'은은하고 기분 좋게 달다'},{w:'모락모락',r:'모락모락',k:'김이나 연기가 부드럽게 피어오르는 모양'}],
        midAsk:'🍲 새해에 떡국을 먹는 특별한 이유가 있나요?',
        mid:'희고 길쭉한 가래떡처럼 무병장수하고, 엽전 모양으로 썬 떡을 먹으며 풍요로운 한 해를 기원하는 뜻이 담겨 있어요. 붕어빵은 팥파인가요, 슈크림파인가요?',
        midRd:'희고 길쭉한 가래떡처럼 무병장수하고 풍요로운 한 해를 기원해요.',
        midKo:'새해 떡국에 담긴 전통적 의미와 겨울 간식 이야기',
        midWords:[{w:'무병장수',r:'무병장수',k:'병 없이 건강하게 오래 사는 것'},{w:'풍요롭다',r:'풍요롭따',k:'넉넉하고 여유가 넘치다'}],
        q:'정겨운 포장마차 사장님께 따뜻하게 화답하는 말은?',
        opts:[
          {nat:'속까지 든든해지네요! 사장님도 2027년엔 대박 나시고 늘 건강하세요!',rd:'속까지 든든해지네요! 사장님도 이천이십칠년엔 대박 나시고 건강하세요!',ko:'음식 칭찬과 따뜻한 새해 덕담',ok:true,words:[{w:'든든하다',r:'든든하다',k:'배가 차고 마음까지 안심이 되다'},{w:'대박 나다',r:'대박 나다',k:'일이 크게 번창하고 성공하다'}]},
          {nat:'차가운 얼음물만 잔뜩 주세요!',rd:'차가운 얼음물만 주세요!',ko:'추운 겨울 새벽엔 따뜻한 음식이 제격이죠!'},
          {nat:'이 음식은 여름 해수욕장에서만 먹잖아요.',rd:'여름에만 먹잖아요.',ko:'붕어빵과 떡국은 겨울 대표 음식이에요!'}
        ]
      },
      {
        name:'서연 작가', badge:'사진작가', topic:'✨ 새해 계획·아리랑',
        greet:'셔터를 누르려는데 배경으로 흐르는 「아리랑」 선율이 너무 뭉클하네요! 저는 2027년에 전국의 일출을 사진집으로 엮어 보려고 계획을 세웠어요.',
        greetRd:'배경으로 흐르는 아리랑 선율이 너무 뭉클하네요!',
        greetKo:'아리랑 감성과 2027년 개인 목표를 나누는 사진작가',
        words:[{w:'뭉클하다',r:'뭉클하다',k:'감정이 갑자기 솟아올라 가슴이 뜨거워지다'},{w:'엮다',r:'역따',k:'작품들을 모아 한 권의 책으로 만들다'}],
        midAsk:'✨ 새해 계획을 작심삼일로 끝내지 않는 비결이 있을까요?',
        mid:'거창한 목표보다 매일 15분씩 꾸준히 실천할 작은 습관을 정하는 게 핵심이더라고요. 고개를 넘듯 한 걸음씩 나아가면 2027년 말엔 분명 큰 결실이 기다릴 거예요!',
        midRd:'매일 꾸준히 실천할 작은 습관을 정하는 게 핵심이더라고요.',
        midKo:'지속 가능한 새해 계획 실천 노하우',
        midWords:[{w:'작심삼일',r:'작심사밀',k:'결심이 사흘을 넘기지 못하고 흐지부지됨'},{w:'결실',r:'결실',k:'노력 끝에 얻는 알찬 성과'}],
        q:'2027년 새해 포부를 멋지게 다짐하는 표현은?',
        opts:[
          {nat:'조급해하지 않고 하루하루 꾸준히 쌓아서 2027년 목표를 꼭 이루겠어요!',rd:'조급해하지 않고 하루하루 꾸준히 쌓아서 이천이십칠년 목표를 꼭 이루겠어요!',ko:'성숙하고 단단한 새해 다짐',ok:true,words:[{w:'조급해하다',r:'조그패하다',k:'마음이 급해 서두르다'},{w:'꾸준히 쌓다',r:'꾸주니 싸타',k:'노력을 차곡차곡 축적하다'}]},
          {nat:'계획은 세워도 어차피 내일 포기할 거예요.',rd:'내일 포기할 거예요.',ko:'시작부터 포기하면 아쉬워요!'},
          {nat:'사진기는 어떻게 켜는 건지 몰라요.',rd:'사진기 켜는 법 몰라요.',ko:'주제와 맞지 않는 대답이에요!'}
        ]
      }
    ]
  },
  {
    id:'us', flag:'🇺🇸', name:'뉴욕 타임스퀘어', country:'미국', lat:40.76, lon:-73.98,
    lang:'en-US', langName:'영어', voice:'Puck',
    weatherTag:'🌃 깊은 밤 · 눈 내리는 야경', weatherType:'snow', isNight:true,
    songName:'Jingle Bells (징글벨) 오르골', missionLabel:'🎉 브로드웨이 컨페티 대포 쏘기',
    npcs:[
      {
        name:'Emma (엠마)', badge:'브로드웨이', topic:'🎭 야경·뮤지컬',
        greet:'Look how the Broadway neon signs shimmer across the snowy street tonight! Even at midnight, Times Square feels like the beating heart of the entire world.',
        greetRd:'룩 하우 더 브로드웨이 네온 사인스 쉬머 어크로스 더 스노위 스트릿 투나잇!',
        greetKo:'오늘 밤 눈 쌓인 거리 위로 브로드웨이 네온 간판이 반짝이는 걸 보세요! 자정에도 타임스퀘어는 온 세상의 심장처럼 뛰고 있죠.',
        words:[{w:'shimmer',r:'쉬머',k:'은은하게 아른거리며 빛나다'},{w:'beating heart',r:'비팅 하트',k:'활기가 넘치는 중심지'}],
        midAsk:'🎭 브로드웨이에서 꼭 봐야 할 분위기 포인트가 있나요?',
        mid:'Standing beneath those glowing theater marquees while snowflakes drift down is pure magic. Every corner here sparks ambition and makes you dream bigger for 2027!',
        midRd:'스탠딩 비니스 도즈 글로잉 시어터 마키스 와일 스노우플레이크스 드리프트 다운 이즈 퓨어 매직!',
        midKo:'빛나는 극장 간판 아래서 눈송이를 맞으면 마법 같아요. 이곳의 모든 모퉁이가 2027년을 더 크게 꿈꾸게 만들죠!',
        midWords:[{w:'theater marquee',r:'시어터 마키',k:'극장 입구의 화려한 돌출 조명 간판'},{w:'spark ambition',r:'스파크 앰비션',k:'야망과 열정에 불을 지피다'}],
        q:'눈 내리는 브로드웨이 야경에 감탄하는 자연스러운 영어 표현은?',
        opts:[
          {nat:'The neon reflections on the snowy street are absolutely breathtaking!',rd:'더 네온 리플렉션스 온 더 스노위 스트릿 아 앱솔루틀리 브레스테이킹!',ko:'눈길 위 네온 반사가 숨이 멎을 만큼 황홀해요!',ok:true,words:[{w:'reflection',r:'리플렉션',k:'(빛·모습의) 반사'},{w:'breathtaking',r:'브레스테이킹',k:'숨이 멎을 정도로 아름다운'}]},
          {nat:'It is way too sunny and humid at this beach.',rd:'잇 이즈 웨이 투 써니 앤 휴미드.',ko:'여기는 눈 오는 밤의 뉴욕 도심이에요!'},
          {nat:'I forgot where I parked my bicycle.',rd:'아이 포갓 웨어 아이 파크드 마이 바이시클.',ko:'대화 맥락에 맞지 않아요!'}
        ]
      },
      {
        name:'Marco (마르코)', badge:'푸드트럭 셰프', topic:'🥨 겨울 길거리 음식',
        greet:'Step right up! Nothing beats a steaming cup of rich hot cocoa and a freshly salted New York pretzel when the winter wind bites!',
        greetRd:'스텝 라잇 업! 낫싱 비츠 어 스티밍 컵 오브 리치 핫 코코아 앤 어 프레쉴리 솔티드 뉴욕 프레즐!',
        greetKo:'이리 오세요! 겨울바람이 매서울 땐 김이 모락모락 나는 진한 핫초코와 갓 구운 뉴욕 프레즐을 이길 게 없죠!',
        words:[{w:'Nothing beats ~',r:'낫싱 비츠',k:'~보다 더 좋은 건 없다 (최고다)'},{w:'steaming',r:'스티밍',k:'김이 펄펄 나는'}],
        midAsk:'🥨 뉴요커들이 연말 거리에서 가장 즐기는 간식 문화는 뭔가요?',
        mid:'People gather around food trucks chatting with total strangers before the Ball Drop. Sharing warm comfort food turns a chilly night into an unforgettable community party!',
        midRd:'피플 개더 어라운드 푸드트럭스 채팅 위드 토탈 스트레인저스 비포 더 볼 드롭!',
        midKo:'볼드롭 전 푸드트럭 앞에 모여 처음 본 사람들과도 수다를 떨죠. 따뜻한 음식을 나누면 추운 밤도 잊지 못할 축제가 돼요!',
        midWords:[{w:'comfort food',r:'컴포트 푸드',k:'마음을 포근하게 위로해 주는 음식'},{w:'chilly',r:'칠리',k:'쌀쌀한'}],
        q:'푸드트럭에서 센스 있게 주문하며 새해 인사를 건네면?',
        opts:[
          {nat:'One hot cocoa with extra marshmallows, please—wishing you a booming 2027!',rd:'원 핫 코코아 위드 엑스트라 마시멜로스, 플리즈—위싱 유 어 부밍 투웬티 투웬티세븐!',ko:'마시멜로 듬뿍 넣은 핫초코 한 잔 주세요—2027년 번창하시길!',ok:true,words:[{w:'booming',r:'부밍',k:'크게 번창하는, 활기찬'},{w:'extra',r:'엑스트라',k:'추가로 듬뿍'}]},
          {nat:'Do you sell snow tires here?',rd:'두 유 셀 스노우 타이어스 히어?',ko:'푸드트럭에서 타이어를 찾고 있어요!'},
          {nat:'I hate warm drinks in winter.',rd:'아이 헤이트 웜 드링크스 인 윈터.',ko:'상대에게 무례하게 들릴 수 있어요!'}
        ]
      },
      {
        name:'Chloe (클로이)', badge:'뉴욕 대학생', topic:'🎯 2027 목표·캐롤',
        greet:'Can you hear "Jingle Bells"? Composed back in 1857, it always reminds me to look back proudly and map out bold goals for 2027!',
        greetRd:'캔 유 히어 징글 벨스? 컴포즈드 백 인 에이틴 피프티세븐, 잇 올웨이즈 리마인즈 미 투 맵 아웃 볼드 골스!',
        greetKo:'「징글벨」 들리세요? 1857년에 만들어진 이 곡을 들으면 늘 지난날을 뿌듯하게 돌아보고 2027년의 대담한 목표를 그리게 돼요!',
        words:[{w:'look back proudly',r:'룩 백 프라우들리',k:'지난날을 뿌듯하게 되돌아보다'},{w:'map out',r:'맵 아웃',k:'구체적으로 계획을 세우다'}],
        midAsk:'🎯 클로이 씨의 2027년 가장 큰 새해 계획은 무엇인가요?',
        mid:'I’m determined to push past my comfort zone—learning a new language and launching my own creative project. What resolution are you committing to in 2027?',
        midRd:'아임 디터민드 투 푸쉬 패스트 마이 컴포트 존 앤 런칭 마이 온 크리에이티브 프로젝트!',
        midKo:'안주하던 영역을 벗어나 새 언어를 배우고 나만의 프로젝트를 시작할 결심이에요. 당신의 2027년 다짐은 뭔가요?',
        midWords:[{w:'comfort zone',r:'컴포트 존',k:'익숙하고 안주하기 쉬운 안전지대'},{w:'commit to',r:'커밋 투',k:'~에 전념하기로 약속하다'}],
        q:'2027년 당찬 새해 결심을 영어로 멋지게 말하면?',
        opts:[
          {nat:'In 2027, I’m going to stay consistent and turn my biggest dream into reality!',rd:'인 투웬티 투웬티세븐, 아임 고잉 투 스테이 컨시스턴트 앤 턴 마이 비기스트 드림 인투 리얼리티!',ko:'2027년엔 꾸준함을 지켜 가장 큰 꿈을 현실로 만들 거예요!',ok:true,words:[{w:'stay consistent',r:'스테이 컨시스턴트',k:'흔들림 없이 꾸준히 유지하다'},{w:'turn ~ into reality',r:'턴 인투 리얼리티',k:'~을 현실로 이루다'}]},
          {nat:'My only goal is sleeping through the whole year.',rd:'마이 온리 골 이즈 슬리핑 스루 더 홀 이어.',ko:'너무 소극적인 답변이에요!'},
          {nat:'Excuse me, when does the library close?',rd:'익스큐즈 미, 웬 더즈 더 라이브러리 클로즈?',ko:'주제와 맞지 않아요!'}
        ]
      }
    ]
  },
  {
    id:'pe', flag:'🇵🇪', name:'마추픽추', country:'페루', lat:-13.16, lon:-72.54,
    lang:'es-ES', langName:'스페인어', voice:'Aoede',
    weatherTag:'🌫️ 이른 아침 · 짙은 산악 운무', weatherType:'fog', isNight:false,
    songName:'El Cóndor Pasa (철새는 날아가고)', missionLabel:'☀️ 고대 잉카 해시계 맞추기',
    npcs:[
      {
        name:'Mateo (마테오)', badge:'역사 가이드', topic:'🏔️ 잉카 유적·안개',
        greet:'¡Bienvenido entre la neblina sagrada de Machu Picchu! Los incas tallaron cada piedra con tanta precisión que ni una hoja cabe entre las grietas.',
        greetRd:'비엔베니도 엔뜨레 라 네블리나 사그라다 데 마추삐추! 로스 잉까스 따야론 까다 삐에드라 꼰 딴따 쁘레시시온!',
        greetKo:'마추픽추의 신비로운 안개 속에 오신 걸 환영해요! 잉카인들은 틈새에 나뭇잎 하나 안 들어갈 만큼 정교하게 돌을 깎았답니다.',
        words:[{w:'neblina',r:'네블리나',k:'산에 낀 뿌연 안개'},{w:'con precisión',r:'꼰 쁘레시시온',k:'매우 정밀하고 정교하게'}],
        midAsk:'🏔️ 왜 이렇게 높은 구름 위에 도시를 세웠나요?',
        mid:'Creían que las cumbres acercaban al ser humano al dios Sol, Inti. Cuando la niebla se abre al amanecer, sientes el pulso vivo de cinco siglos de historia.',
        midRd:'끄레이안 께 라스 꿈브레스 아세르까반 알 디오스 솔, 인띠! 꾸안도 라 니에블라 세 아브레!',
        midKo:'산 정상이 인간을 태양신 인티와 가깝게 해 준다고 믿었거든요. 동틀 녘 안개가 걷히면 500년 역사의 숨결이 느껴져요.',
        midWords:[{w:'cumbre',r:'꿈브레',k:'산봉우리, 정상'},{w:'pulso vivo',r:'뿔소 비보',k:'살아 숨 쉬는 맥박/숨결'}],
        q:'안개 속 마추픽추의 장엄함을 스페인어로 표현하면?',
        opts:[
          {nat:'¡Es asombroso cómo la historia y la naturaleza se funden entre las nubes!',rd:'에스 아솜브로소 꼬모 라 이스또리아 이 라 나뚜랄레사 세 푼덴 엔뜨레 라스 누베스!',ko:'역사와 자연이 구름 사이로 어우러지는 모습이 경이로워요!',ok:true,words:[{w:'asombroso',r:'아솜브로소',k:'경이로운, 놀라운'},{w:'fundirse',r:'푼디르세',k:'하나로 녹아들다'}]},
          {nat:'¿Dónde puedo comprar un boleto de metro?',rd:'돈데 뿌에도 꼼쁘라르 운 볼레또 데 메뜨로?',ko:'안데스 산속엔 지하철이 없어요!'},
          {nat:'Hace demasiado calor en este desierto.',rd:'아세 데마시아도 깔로르.',ko:'이곳은 시원한 고산 지대예요!'}
        ]
      },
      {
        name:'Elena (엘레나)', badge:'직물 장인', topic:'🧶 안데스 공예·알파카',
        greet:'¡Toca esta lana de alpaca! En los Andes tejemos cada poncho a mano con tintes naturales de flores, tierra y montañas.',
        greetRd:'또까 에스따 라나 데 알빠까! 떼헤모스 까다 똔초 아 마노 꼰 띤떼스 나뚜랄레스!',
        greetKo:'이 알파카 털 좀 만져 보세요! 안데스에서는 꽃과 흙, 산에서 얻은 천연 염료로 판초를 한 땀 한 땀 손으로 짠답니다.',
        words:[{w:'tejer a mano',r:'떼헤르 아 마노',k:'손으로 직접 직조하다'},{w:'tintes naturales',r:'띤떼스 나뚜랄레스',k:'천연 염료'}],
        midAsk:'🧶 판초의 알록달록한 색깔에도 특별한 뜻이 있나요?',
        mid:'¡Claro! El rojo simboliza la vitalidad de la tierra y el dorado representa la luz del sol. Llevar estos colores en Año Nuevo atrae energía positiva.',
        midRd:'엘 로호 심볼리사 라 비딸리다드 이 엘 도라도 레쁘레센따 라 루스 델 솔!',
        midKo:'물론이죠! 빨강은 대지의 생명력, 금빛은 태양빛을 뜻해요. 새해에 이 색을 걸치면 좋은 기운이 찾아온대요.',
        midWords:[{w:'vitalidad',r:'비딸리다드',k:'생명력, 활기'},{w:'atraer energía positiva',r:'아뜨라에르 에네르히아 뽀시띠바',k:'긍정적인 기운을 불러오다'}],
        q:'장인의 작품에 진심으로 감탄을 전하는 스페인어는?',
        opts:[
          {nat:'¡Qué artesanía tan cálida y llena de alma! Admiro mucho su dedicación.',rd:'께 아르떼사니아 딴 깔리다 이 예나 데 알마! 아드미로 무초 수 데디까시온.',ko:'정말 따뜻하고 혼이 담긴 공예품이네요! 정성에 감탄했어요.',ok:true,words:[{w:'artesanía',r:'아르떼사니아',k:'전통 수공예'},{w:'dedicación',r:'데디까시온',k:'헌신, 정성'}]},
          {nat:'Prefiero ropa hecha en una fábrica rápida.',rd:'쁘레피에로 로빠 데 파브리가.',ko:'전통 장인에겐 아쉬운 말이에요!'},
          {nat:'¿A qué hora sale el barco?',rd:'아 께 오라 살레 엘 바르꼬?',ko:'배가 다니는 곳이 아니에요!'}
        ]
      },
      {
        name:'Diego (디에고)', badge:'안데스 트레커', topic:'🧭 새해 도전·음악',
        greet:'Subir este sendero en zigzag con "El Cóndor Pasa" de fondo me dio la claridad perfecta para planear mis desafíos de 2027!',
        greetRd:'수비르 에스떼 센데로 꼰 엘 꼰도르 빠사 메 디오 끌라리다드 빠라 쁠라네아르 미스 데사피오스!',
        greetKo:'「철새는 날아가고」 선율을 들으며 이 S자 산길을 오르니 2027년 도전을 설계할 맑은 영감이 떠올랐어요!',
        words:[{w:'sendero',r:'센데로',k:'산길, 오솔길'},{w:'desafío',r:'데사피오',k:'도전 과제'}],
        midAsk:'🧭 2027년에 꼭 도전하고 싶은 새해 계획이 뭔가요?',
        mid:'Quiero superar mis propios límites, aprender nuevas culturas y nunca perder la curiosidad. Al igual que el cóndor, debemos atrevernos a volar alto en 2027.',
        midRd:'끼에로 수뻬라르 미스 쁘로삐오스 리미떼스 이 아뜨레베르노스 아 볼라르 알또 엔 도스 밀 베인띠시에떼!',
        midKo:'제 한계를 뛰어넘고 새로운 문화를 배우며 호기심을 잃지 않으려 해요. 콘도르처럼 2027년엔 높게 날아오를 용기를 내야죠!',
        midWords:[{w:'superar límites',r:'수뻬라르 리미떼스',k:'한계를 뛰어넘다'},{w:'atreverse a',r:'아뜨레베르세 아',k:'과감히 ~에 도전하다'}],
        q:'새해 도전을 서로 응원하는 멋진 스페인어 표현은?',
        opts:[
          {nat:'¡Que en 2027 tengamos el coraje de conquistar cada sueño paso a paso!',rd:'께 엔 도스 밀 베인띠시에떼 뗑가모스 엘 꼬라헤 데 꽁끼스따르 까다 수에뇨!',ko:'2027년엔 한 걸음씩 모든 꿈을 이뤄낼 용기가 함께하길!',ok:true,words:[{w:'coraje',r:'꼬라헤',k:'용기, 배짱'},{w:'paso a paso',r:'빠소 아 빠소',k:'차근차근 한 걸음씩'}]},
          {nat:'No tengo ganas de caminar nunca más.',rd:'노 뗑고 가나스 데 까미나르.',ko:'도전 의지가 꺾인 표현이에요!'},
          {nat:'La sopa está un poco salada.',rd:'라 소빠 에스따 살라다.',ko:'식당 표현이에요!'}
        ]
      }
    ]
  },
  {
    id:'tw', flag:'🇹🇼', name:'아리산 운해', country:'대만', lat:23.51, lon:120.80,
    lang:'zh-TW', langName:'대만어', voice:'Leda',
    weatherTag:'🌫️ 새벽 · 뿌연 삼나무 숲 안개', weatherType:'fog', isNight:false,
    songName:'望春風 (망춘풍) 오르골', missionLabel:'🚩 산림열차 출발 신호 깃발 흔들기',
    npcs:[
      {
        name:'小明 (샤오밍)', badge:'역무원', topic:'🚂 숲 데크길·열차',
        greet:'早安！穿過這片薄霧瀰漫的千年檜木林，阿里山紅色小火車正準備鳴笛出發呢！',
        greetRd:'자오안! 추안궈 쩌 피엔 보우 미만 더 치엔니엔 콰이무린, 아리산 훙서 샤오훠처 쩡 준베이 밍디 추파 너!',
        greetKo:'좋은 아침이에요! 옅은 안개가 감도는 천년 삼나무 숲을 지나 아리산 붉은 산림열차가 곧 기적을 울리며 출발할 참이에요!',
        words:[{w:'薄霧瀰漫',r:'보우 미만',k:'옅은 안개가 자욱하게 퍼지다'},{w:'檜木林',r:'콰이무린',k:'편백·삼나무 숲'},{w:'鳴笛',r:'밍디',k:'기차 기적을 울리다'}],
        midAsk:'🚂 아리산 숲길을 걸을 때 어떤 점이 가장 특별한가요?',
        mid:'走在木棧道上深吸一口芬多精，看著陽光穿透霧氣灑下來，會讓人瞬間忘記城市的喧囂。',
        midRd:'저우 짜이 무잔다오 샹 선시 이커우 펀둬징, 랑 런 순찌엔 왕지 청스 더 쉬엔샤오!',
        midKo:'나무 데크길을 걸으며 피톤치드를 깊이 들이마시고, 안개를 뚫고 쏟아지는 햇살을 보면 도시의 소음이 순식간에 잊혀요.',
        midWords:[{w:'芬多精',r:'펀둬징',k:'숲속 피톤치드'},{w:'喧囂',r:'쉬엔샤오',k:'도시의 시끄러운 소음과 번잡함'}],
        q:'안개 낀 아리산 숲의 상쾌함을 대만 번체자로 표현하면?',
        opts:[
          {nat:'這裡的空氣清新得令人陶醉，彷彿走進了仙境一樣！',rd:'쩌리 더 콩치 칭신 더 링런 타오쭈이, 팡푸 저우찐 러 시엔징 이양!',ko:'여기 공기가 취할 만큼 상쾌해서 마치 신선의 세계에 들어온 것 같아요!',ok:true,words:[{w:'令人陶醉',r:'링런 타오쭈이',k:'황홀하게 빠져들게 만들다'},{w:'彷彿',r:'팡푸',k:'마치 ~인 것처럼'}]},
          {nat:'請問這個百貨公司幾樓有電影院？',rd:'칭원 지러우 여우 디엔잉위엔?',ko:'여기는 숲속 산림역이에요!'},
          {nat:'外面的太陽曬得我頭昏。',rd:'타이양 싸이 더 워 터우훈.',ko:'지금은 안개 낀 선선한 새벽이에요!'}
        ]
      },
      {
        name:'阿Mei (아메이)', badge:'찻집 주인', topic:'🍵 우롱차 문화',
        greet:'來喝杯現泡的阿里山高山烏龍茶暖暖身子吧！高山霧氣滋養出的茶葉，喝起來清香回甘喔！',
        greetRd:'라이 허베이 시엔파오 더 아리산 가오산 우롱차! 허치라이 칭샹 후이간 오!',
        greetKo:'갓 우려낸 아리산 고산 우롱차 한 잔으로 몸을 녹이세요! 고산 안개가 키워낸 찻잎이라 향이 맑고 끝맛이 달콤하게 남아요!',
        words:[{w:'現泡',r:'시엔파오',k:'방금 갓 우려낸'},{w:'清香回甘',r:'칭샹 후이간',k:'향이 맑고 마신 뒤 입안에 단맛이 감돌다'}],
        midAsk:'🍵 대만에서 차를 나누는 문화엔 어떤 마음이 담겨 있나요?',
        mid:'在台灣，泡茶不只是解渴，更是放慢腳步、和朋友敞開心扉聊天的溫暖儀式。這就是台灣最迷人的人情味！',
        midRd:'파오차 부즈 스 지에커, 겅 스 팡만 쟈오부, 창카이 신페이 랴오티엔 더 원누안 이스!',
        midKo:'대만에서 차를 우리는 건 갈증 해소가 아니라 발걸음을 늦추고 마음을 터놓는 따뜻한 의식이에요. 이게 바로 대만의 정(人情味)이죠!',
        midWords:[{w:'敞開心扉',r:'창카이 신페이',k:'마음의 문을 활짝 열다'},{w:'人情味',r:'런칭웨이',k:'따뜻한 인정과 배려'}],
        q:'따뜻한 우롱차를 대접받고 정중하게 감사 인사를 하면?',
        opts:[
          {nat:'這杯茶香氣撲鼻、餘韻無窮，謝謝您的熱情款待！',rd:'쩌 베이 차 샹치 푸비, 위윈 우충, 시에시에 닌 더 러칭 콴다이!',ko:'이 차는 향이 코끝을 감돌고 여운이 끝없네요, 따뜻한 환대 감사합니다!',ok:true,words:[{w:'香氣撲鼻',r:'샹치 푸비',k:'향기가 코끝을 강하게 감돌다'},{w:'熱情款待',r:'러칭 콴다이',k:'정성스럽고 따뜻한 대접'}]},
          {nat:'我要兩杯冰美式加珍珠。',rd:'워 야오 량베이 빙메이스 쟈 전주.',ko:'여기는 전통 우롱차 찻집이에요!'},
          {nat:'這茶一點味道都沒有。',rd:'쩌 차 이디엔 웨이다오 도우 메이여우.',ko:'주인장께 실례가 되는 표현이에요!'}
        ]
      },
      {
        name:'Kevin (케빈)', badge:'대만 여행객', topic:'🏮 2027 계획·望春風',
        greet:'聽著1933年的老歌「望春風」看著雲海，我決定2027年要鼓起勇氣去完成一直拖延的夢想！',
        greetRd:'팅저 이지우산산니엔 더 왕춘펑 칸저 윈하이, 워 쥐에딩 얼링얼치니엔 야오 구치 융치!',
        greetKo:'1933년 명곡 「망춘풍」을 들으며 운해를 보니, 2027년엔 그동안 미뤄둔 꿈에 용기 내어 도전하기로 결심했어요!',
        words:[{w:'鼓起勇氣',r:'구치 융치',k:'용기를 북돋워 내다'},{w:'拖延',r:'퉈옌',k:'계속 뒤로 미루다'}],
        midAsk:'🏮 천등에 어떤 2027년 새해 계획을 적으실 건가요?',
        mid:'我想寫下「突破自我、珍惜當下」。不管新的一年風浪多大，只要保持好奇心，一定會收穫滿滿！',
        midRd:'워 샹 시에샤 투포 쯔워, 전시 당샤! 즈야오 바오츠 하오치신, 이딩 후이 서우훠 만만!',
        midKo:'"스스로를 돌파하고 현재를 소중히"라고 적을 거예요. 새해에 풍랑이 커도 호기심만 지키면 분명 풍성한 수확이 있을 거예요!',
        midWords:[{w:'突破自我',r:'투포 쯔워',k:'자신의 한계를 돌파하다'},{w:'珍惜當下',r:'전시 당샤',k:'지금 이 순간을 소중히 여기다'}],
        q:'서로의 2027년 새해 도전을 힘차게 응원하면?',
        opts:[
          {nat:'祝我們2027年都能乘風破浪，把每一個心願都變成現實！',rd:'주 워먼 얼링얼치니엔 도우 넝 청펑포랑, 바 메이이거 신위엔 도우 비엔청 시엔스!',ko:'우리 모두 2027년 풍랑을 헤치고 모든 소원을 현실로 만들길!',ok:true,words:[{w:'乘風破浪',r:'청펑포랑',k:'거센 바람과 파도를 헤치고 나아가다'},{w:'變成現實',r:'비엔청 시엔스',k:'현실이 되다'}]},
          {nat:'我昨天忘了帶雨傘出門。',rd:'워 쭤티엔 왕러 다이 위산.',ko:'주제와 맞지 않아요!'},
          {nat:'請問廁所在哪裡？',rd:'칭원 처숴 짜이 나리?',ko:'화장실 묻는 표현이에요!'}
        ]
      }
    ]
  },
  {
    id:'ch', flag:'🇨🇭', name:'융프라우 알프스', country:'스위스', lat:46.55, lon:7.98,
    lang:'de-DE', langName:'독일어', voice:'Orus',
    weatherTag:'❄️ 알펜글로우 · 함박눈', weatherType:'snow', isNight:false,
    songName:'Stille Nacht (고요한 밤) 차임벨', missionLabel:'🧀 알프스 치즈 퐁듀 젓기',
    npcs:[
      {
        name:'Hans (한스)', badge:'산악 가이드', topic:'🏔️ 알프스 설경',
        greet:'Grüezi! Wenn das erste Sonnenlicht die schneebedeckten Gipfel rosa färbt, nennen wir dieses Naturwunder „Alpenglühen“.',
        greetRd:'그뤼에치! 벤 다스 에어스테 조넨리히트 디 기펠 로자 페어프트, 네넨 비어 다스 알펜글뤼엔!',
        greetKo:'안녕하세요(스위스 인사)! 첫 햇살이 만년설 봉우리를 분홍빛으로 물들이는 이 경이로운 현상을 알펜글로우라고 부른답니다.',
        words:[{w:'schneebedeckt',r:'슈네베덱트',k:'눈으로 뒤덮인'},{w:'Naturwunder',r:'나투어분더',k:'자연의 경이'}],
        midAsk:'🏔️ 융프라우 마을만의 겨울 매력은 무엇인가요?',
        mid:'Hier knirscht der frische Schnee unter jedem Schritt, und die klare Bergluft wirkt wie ein Neustart für Körper und Geist.',
        midRd:'히어 크니르쉬트 데어 프리셰 슈네, 운트 디 클라레 베르크루프트 비르크트 비 아인 노이슈타르트!',
        midKo:'발걸음마다 뽀드득 새 눈이 밟히고, 맑은 알프스 산 공기가 몸과 마음을 완전히 새로 시작하게 해 주죠.',
        midWords:[{w:'knirschen',r:'크니르셴',k:'(눈이) 뽀드득 소리 나다'},{w:'Neustart',r:'노이슈타르트',k:'새로운 출발, 리셋'}],
        q:'설산 풍경의 감동을 독일어로 멋지게 표현하면?',
        opts:[
          {nat:'Diese stille Winterlandschaft raubt mir wirklich den Atem!',rd:'디제 슈틸레 빈터란트샤프트 라웁트 미어 비어클리히 덴 아템!',ko:'이 고요한 설경은 정말 숨이 멎을 만큼 아름답네요!',ok:true,words:[{w:'Winterlandschaft',r:'빈터란트샤프트',k:'겨울 설경'},{w:'den Atem rauben',r:'덴 아템 라우벤',k:'숨이 멎을 만큼 감탄시키다'}]},
          {nat:'Ich möchte bitte eine Fahrkarte nach Berlin.',rd:'이히 뫼히테 아이네 파르카르테.',ko:'표 구매 표현이에요!'},
          {nat:'Im Sommer gehe ich gern schwimmen.',rd:'임 조머 게에 이히 게른 슈비멘.',ko:'눈 내리는 설산 풍경과는 달라요!'}
        ]
      },
      {
        name:'Clara (클라라)', badge:'퐁듀 셰프', topic:'🧀 스위스 치즈 퐁듀',
        greet:'Komm näher ans Feuer! Bei diesem dichten Schneefall gibt es nichts Gemütlicheres als ein heißes Schweizer Käsefondue!',
        greetRd:'콤 네어 안스 포이어! 바이 디젬 슈네팔 기프트 에스 니히츠 게뮈틀리헤레스 알스 케제퐁듀!',
        greetKo:'불가 가까이 오세요! 이렇게 함박눈이 펑펑 내릴 땐 뜨거운 스위스 치즈 퐁듀만큼 아늑한 게 없답니다!',
        words:[{w:'Schneefall',r:'슈네팔',k:'눈이 내리는 것, 강설'},{w:'gemütlich',r:'게뮈틀리히',k:'포근하고 아늑한'}],
        midAsk:'🧀 치즈 퐁듀를 먹을 때 재밌는 스위스 전통이 있나요?',
        mid:'Man rührt immer in Form einer Acht, damit der Käse cremig bleibt! Und wer sein Brot im Topf verliert, lädt die Freunde auf die nächste Runde ein!',
        midRd:'만 뤼어트 인 포름 아이너 아흐트! 베어 자인 브로트 페어리어트, 레트 디 프로인데 아인!',
        midKo:'치즈가 부드럽게 유지되도록 늘 8자 모양으로 저어요! 냄비에 빵을 빠뜨리면 친구들에게 한턱내는 재밌는 규칙도 있답니다!',
        midWords:[{w:'rühren',r:'뤼렌',k:'(국자·주걱으로) 젓다'},{w:'einladen',r:'아인라덴',k:'대접하다, 한턱내다'}],
        q:'치즈 퐁듀를 맛보고 맛있게 칭찬하는 독일어는?',
        opts:[
          {nat:'Herrlich cremig und würzig! Das wärmt einem sofort das Herz!',rd:'헤어리히 크레미히 운트 뷔어치히! 다스 베어므트 아이넴 조포르트 다스 헤어츠!',ko:'정말 부드럽고 풍미가 깊어요! 단번에 마음까지 따뜻해지네요!',ok:true,words:[{w:'würzig',r:'뷔어치히',k:'풍미가 깊고 고소한'},{w:'das Herz wärmen',r:'다스 헤어츠 베어멘',k:'마음을 따뜻하게 데우다'}]},
          {nat:'Ich habe meinen Regenschirm vergessen.',rd:'이히 하베 마이넨 레겐쉬름 페어게센.',ko:'우산 이야기예요!'},
          {nat:'Das Museum öffnet um neun Uhr.',rd:'다스 무제움 외프네트 움 노인 우어.',ko:'주제와 맞지 않아요!'}
        ]
      },
      {
        name:'Lukas (루카스)', badge:'알프스 스키어', topic:'🎯 새해 루틴·고요한 밤',
        greet:'Hörst du „Stille Nacht“ von 1818? In dieser friedlichen Bergwelt habe ich mir für 2027 vorgenommen, bewusster und mutiger zu leben!',
        greetRd:'회어스트 두 슈틸레 나흐트 폰 아흐첸훈더트아흐첸? 퓌어 츠바이타우젠트지벤운트츠반치히!',
        greetKo:'1818년 「고요한 밤」 들리세요? 이 평화로운 산속에서 2027년엔 더 깨어 있고 용기 있게 살기로 다짐했어요!',
        words:[{w:'sich vornehmen',r:'지히 포어네멘',k:'~하기로 단단히 결심하다'},{w:'bewusster',r:'베부스터',k:'더 의식적이고 충실하게'}],
        midAsk:'🎯 2027년에 꼭 지키고 싶은 루카스 씨만의 루틴이 있나요?',
        mid:'Jeden Morgen früh aufstehen, Zeit in der Natur verbringen und Schritt für Schritt an meinen Zielen arbeiten. Was willst du 2027 erreichen?',
        midRd:'예덴 모르겐 프뤼 아우프슈테엔 운트 슈리트 퓌어 슈리트 안 마이넨 칠렌 아르바이텐!',
        midKo:'매일 일찍 일어나 자연 속에서 시간을 보내며 한 걸음씩 목표를 향해 나아가려 해요. 2027년에 무엇을 이루고 싶나요?',
        midWords:[{w:'Schritt für Schritt',r:'슈리트 퓌어 슈리트',k:'차근차근 한 걸음씩'},{w:'erreichen',r:'에어라이헨',k:'(목표를) 달성하다'}],
        q:'독일어로 서로의 2027년 소원 성취를 축복하면?',
        opts:[
          {nat:'Frohes neues Jahr 2027! Mögen all deine Vorsätze erfolgreich gelingen!',rd:'프로에스 노이에스 야르 츠바이타우젠트지벤운트츠반치히! 뫼겐 알 다이네 포어제체 게링엔!',ko:'2027 새해 복 많이 받으세요! 당신의 모든 새해 다짐이 성공적으로 이루어지길!',ok:true,words:[{w:'Vorsatz',r:'포어자츠',k:'새해 결심, 다짐'},{w:'gelingen',r:'겔링엔',k:'성공적으로 잘 이루어지다'}]},
          {nat:'Wo kann ich hier Briefmarken kaufen?',rd:'보 칸 이히 브리프마르켄 카우펜?',ko:'우표 사는 질문이에요!'},
          {nat:'Ich bin heute sehr müde und gehe heim.',rd:'이히 빈 호이테 제어 뮈데.',ko:'축복 표현이 아니에요!'}
        ]
      }
    ]
  },
  {
    id:'fr', flag:'🇫🇷', name:'파리 몽마르트르', country:'프랑스', lat:48.88, lon:2.34,
    lang:'fr-FR', langName:'프랑스어', voice:'Zephyr',
    weatherTag:'🌧️ 비 오는 밤 · 안개 낀 골목', weatherType:'rain', isNight:true,
    songName:'Les Anges dans nos campagnes (천사들의 노래가)', missionLabel:'✨ 에펠탑 반짝임 스위치 누르기',
    npcs:[
      {
        name:'Chloé (클로에)', badge:'파리지엔', topic:'🌧️ 비 오는 밤·야경',
        greet:'Bonsoir ! Regarde comme les lumières des cafés se reflètent sur les pavés mouillés dans la brume de Montmartre—Paris la nuit est un pur poème.',
        greetRd:'봉수아르! 르갸르드 꼼 레 뤼미에르 데 카페 스 르플레트 쉬르 레 파베 무예 당 라 브륌!',
        greetKo:'좋은 밤이에요! 몽마르트르 안개 속 젖은 돌길 위로 카페 불빛이 비치는 걸 보세요—파리의 밤은 한 편의 시 같아요.',
        words:[{w:'pavés mouillés',r:'파베 무예',k:'비에 젖은 포석(돌길)'},{w:'se refléter',r:'스 르플레떼',k:'빛이 반사되어 비치다'},{w:'brume',r:'브륌',k:'몽환적인 안개'}],
        midAsk:'🌧️ 비 오는 밤 몽마르트르 골목이 왜 그렇게 낭만적인가요?',
        mid:'La pluie adoucit les bruits de la ville et fait briller chaque lanterne comme de l’or. C’est l’instant rêvé pour admirer la tour Eiffel qui scintille au loin.',
        midRd:'라 플뤼 아두시 레 브뤼 드 라 빌 에 페 브리예 샤크 랑테른 꼼 드 로르!',
        midKo:'빗소리가 도시 소음을 부드럽게 감싸고 모든 가로등이 금빛처럼 빛나거든요. 멀리 반짝이는 에펠탑을 보기에 꿈같은 순간이죠.',
        midWords:[{w:'adoucir',r:'아두시르',k:'부드럽게 누그러뜨리다'},{w:'scintiller',r:'생띠예',k:'별처럼 반짝이다'}],
        q:'비 오는 밤 파리 골목의 낭만을 프랑스어로 표현하면?',
        opts:[
          {nat:'Cette ruelle brumeuse sous la pluie a un charme absolument inoubliable !',rd:'세트 뤼엘 브뤼뫼즈 수 라 플뤼 아 앙 샤름 압솔뤼망 이누블리아블!',ko:'비 내리는 이 뿌연 골목은 정말 잊지 못할 매력이 있네요!',ok:true,words:[{w:'ruelle brumeuse',r:'뤼엘 브뤼뫼즈',k:'안개 낀 작은 골목'},{w:'inoubliable',r:'이누블리아블',k:'결코 잊을 수 없는'}]},
          {nat:'Il fait quarante degrés au soleil ici.',rd:'일 페 꺄랑트 드그레.',ko:'지금은 비 오는 밤이에요!'},
          {nat:'Où se trouve l’aéroport principal ?',rd:'우 스 트루브 라에로포르?',ko:'공항 묻는 말이에요!'}
        ]
      },
      {
        name:'Julien (줄리앙)', badge:'카페 바리스타', topic:'☕ 파리 카페 문화',
        greet:'Entrez vous abriter de la pluie ! Un chocolat chaud onctueux et un croissant tout juste sorti du four vous attendent au comptoir.',
        greetRd:'앙트레 부 자브리떼 드 라 플뤼! 앙 쇼꼴라 쇼 에 앙 크루아상 뚜 쥐스트 소르띠 뒤 푸르!',
        greetKo:'비 좀 피하러 들어오세요! 부드러운 핫초코와 오븐에서 갓 나온 크루아상이 카운터에서 기다리고 있어요.',
        words:[{w:'s’abriter de la pluie',r:'사브리떼 드 라 플뤼',k:'비를 피하다'},{w:'sorti du four',r:'소르띠 뒤 푸르',k:'오븐에서 갓 구워 나온'}],
        midAsk:'☕ 파리 사람들에게 카페는 어떤 공간인가요?',
        mid:'À Paris, le café est notre deuxième salon : on y lit, on refait le monde entre amis et on prend le temps de savourer la vie sans jamais se presser.',
        midRd:'르 카페 에 노트르 되지엠 살롱: 온 쁘랑 르 땅 드 사부레 라 비!',
        midKo:'파리에서 카페는 제2의 거실이에요. 책을 읽고 친구들과 세상을 논하며 서두르지 않고 삶을 음미하는 공간이죠.',
        midWords:[{w:'refaire le monde',r:'르페르 르 몽드',k:'친구들과 밤새 깊은 수다를 떨다(관용구)'},{w:'savourer la vie',r:'사부레 라 비',k:'삶의 맛을 음미하다'}],
        q:'바리스타에게 우아하게 주문하고 감사 인사를 전하면?',
        opts:[
          {nat:'Je vais prendre un café crème, s’il vous plaît—votre bistro est si chaleureux !',rd:'쥬 베 프랑드르 앙 카페 크렘, 보트르 비스트로 에 시 샬뢰뢰!',ko:'카페 크렘 한 잔 주세요—카페 분위기가 정말 포근하네요!',ok:true,words:[{w:'chaleureux',r:'샬뢰뢰',k:'따뜻하고 정감 넘치는'},{w:'prendre',r:'프랑드르',k:'(음식·음료를) 주문해 먹다'}]},
          {nat:'Le service est trop rapide, je pars.',rd:'르 세르비스 에 트로 라피드.',ko:'어색한 표현이에요!'},
          {nat:'Combien coûte ce parapluie cassé ?',rd:'꽁비앙 꾸뜨 스 파라플뤼?',ko:'카페 주문이 아니에요!'}
        ]
      },
      {
        name:'Camille (카미유)', badge:'거리 화가', topic:'🎨 2027 꿈·캐롤',
        greet:'Même sous la bruine, j’esquisse Montmartre en écoutant « Les Anges dans nos campagnes ». En 2027, je rêve d’exposer mes toiles dans toute l’Europe !',
        greetRd:'멤 수 라 브뤼인, 제스키스 몽마르트르! 앙 되 밀 뱅트세트, 쥬 레브 덱스포제 메 뚜알!',
        greetKo:'이슬비 속에서도 「천사들의 노래가」를 들으며 몽마르트르를 스케치해요. 2027년엔 유럽 전역에서 제 그림을 전시하는 게 꿈이에요!',
        words:[{w:'bruine',r:'브뤼인',k:'보슬비, 이슬비'},{w:'exposer ses toiles',r:'엑스포제 세 뚜알',k:'작품(캔버스)을 전시하다'}],
        midAsk:'🎨 예술가로서 2027년을 맞이하는 마음가짐이 궁금해요!',
        mid:'Il faut oser créer sans craindre l’imperfection. Croquer la vie à pleines dents, voilà mon secret pour une année 2027 lumineuse !',
        midRd:'일 포 오제 크레에 상 크랭드르 랭페르펙시옹! 크로께 라 비 아 플렌 당!',
        midKo:'완벽하지 않을까 두려워하지 말고 과감히 창작해야죠. 인생을 마음껏 만끽하는 것, 그게 빛나는 2027년의 비결이에요!',
        midWords:[{w:'oser',r:'오제',k:'용기 내어 ~하다'},{w:'croquer la vie à pleines dents',r:'크로께 라 비 아 플렌 당',k:'인생을 온몸으로 만끽하다'}],
        q:'화가의 꿈을 응원하며 멋진 새해 축복을 건네면?',
        opts:[
          {nat:'Bonne année 2027 ! Que votre talent rayonne partout et réalise tous vos rêves !',rd:'본 아네 되 밀 뱅트세트! 께 보트르 딸랑 레욘 빠르뚜!',ko:'2027 새해 복 많이 받으세요! 재능이 곳곳에 빛나 모든 꿈을 이루시길!',ok:true,words:[{w:'rayonner',r:'레요네',k:'눈부시게 빛을 발하다'},{w:'talent',r:'딸랑',k:'재능'}]},
          {nat:'Je n’aime pas du tout la peinture.',rd:'쥬 넴 빠 라 팽튀르.',ko:'화가에게 실례되는 말이에요!'},
          {nat:'Quel bus va à la gare du Nord ?',rd:'껠 뷔스 바 아 라 갸르?',ko:'교통편 질문이에요!'}
        ]
      }
    ]
  },
  {
    id:'gr', flag:'🇬🇷', name:'산토리니 이아', country:'그리스', lat:36.46, lon:25.37,
    lang:'el-GR', langName:'그리스어', voice:'Fenrir',
    weatherTag:'☀️ 화창한 아침 · 눈부신 에게해', weatherType:'clear', isNight:false,
    songName:'지중해 어쿠스틱 기타 선율', missionLabel:'🏊 에게해 절벽 다이빙 수영',
    npcs:[
      {
        name:'Nikos (니코스)', badge:'건축가', topic:'🏛️ 하얀 벽돌·파란 돔',
        greet:'Καλώς ήρθες στην Οία! Οι λευκοί πέτρινοι τοίχοι αντανακλούν τον ήλιο και κρατούν τα σπίτια δροσερά όλο τον χρόνο.',
        greetRd:'칼로스 이르테스 스틴 이아! 이 레프키 페트리니 티히 안타나클룬 톤 일리오!',
        greetKo:'이아 마을에 오신 걸 환영해요! 하얀 석조 벽은 햇빛을 반사해 일 년 내내 집안을 시원하게 지켜 주는 지혜가 담겨 있죠.',
        words:[{w:'πέτρινοι τοίχοι',r:'페트리니 티히',k:'돌(벽돌)로 쌓은 벽'},{w:'αντανακλώ',r:'안타나클로',k:'빛을 반사하다'}],
        midAsk:'🏛️ 에게해의 파란 돔 색깔에도 이유가 있나요?',
        mid:'Το μπλε του κοβαλτίου συμβολίζει τον ουρανό και τη θάλασσα. Όταν κοιτάς από το στενό σοκάκι, η αρμονία λευκού και γαλάζιου ηρεμεί αμέσως την ψυχή.',
        midRd:'토 블레 심볼리지 톤 우라노 케 티 탈라사! 이 아르모니아 이레미 틴 프시히!',
        midKo:'코발트 블루는 하늘과 바다를 상징해요. 좁은 골목에서 바라보면 하양과 파랑의 조화가 단번에 영혼을 평온하게 해 주죠.',
        midWords:[{w:'σοκάκι',r:'소카키',k:'정겨운 좁은 골목길'},{w:'ηρεμώ την ψυχή',r:'이레모 틴 프시히',k:'영혼을 평온하게 하다'}],
        q:'산토리니 마을의 아름다움을 그리스어로 표현하면?',
        opts:[
          {nat:'Η αντίθεση του λευκού με το γαλάζιο Αιγαίο μοιάζει με όνειρο!',rd:'이 안티테시 투 레프쿠 메 토 갈라지오 에게오 미아지 메 오니로!',ko:'하얀 마을과 푸른 에게해의 대비가 정말 꿈만 같아요!',ok:true,words:[{w:'αντίθεση',r:'안티테시',k:'선명한 색채 대비'},{w:'όνειρο',r:'오니로',k:'꿈'}]},
          {nat:'Κάνει πολύ κρύο με χιόνι εδώ.',rd:'카니 폴리 크리오 메 히오니.',ko:'산토리니는 화창한 지중해예요!'},
          {nat:'Πόσο κοστίζει αυτό το εισιτήριο τρένου;',rd:'포소 코스티지 토 이시티리오?',ko:'산토리니엔 기차가 없어요!'}
        ]
      },
      {
        name:'Sofia (소피아)', badge:'요트 선장', topic:'⛵ 에게해 라이프',
        greet:'Καλημέρα! Η θάλασσα σήμερα είναι τόσο διάφανη που μπορείς να δεις τον βυθό από την προβλήτα!',
        greetRd:'칼리메라! 이 탈라사 이네 토소 디아파니 푸 보리스 나 디스 톤 비토!',
        greetKo:'좋은 아침! 오늘 바다가 얼마나 투명한지 부두 위에서 바닷속 바닥까지 훤히 들여다보여요!',
        words:[{w:'διάφανη',r:'디아파니',k:'수정처럼 투명한'},{w:'προβλήτα',r:'프로블리타',k:'나무 부두, 선착장'}],
        midAsk:'⛵ 그리스 사람들이 중요하게 여기는 삶의 태도가 궁금해요!',
        mid:'Εμείς πιστεύουμε στη φιλοξενία και στο να ζεις τη στιγμή χωρίς βιασύνη. Μια βουτιά στο Αιγαίο καθαρίζει κάθε έγνοια!',
        midRd:'에미스 피스테부메 스티 필록세니아! 미아 부티아 스토 에게오 카타리지 카테 에그니아!',
        midKo:'우리는 손님을 따뜻이 맞는 환대(필록세니아)와 서두르지 않고 현재를 사는 걸 소중히 여겨요. 에게해에 풍덩 뛰어들면 모든 근심이 씻겨 나가죠!',
        midWords:[{w:'φιλοξενία',r:'필록세니아',k:'그리스의 따뜻한 손님 환대 정신'},{w:'βουτιά',r:'부티아',k:'바다로 풍덩 다이빙하기'}],
        q:'에게해 바다의 청량함을 기분 좋게 표현하면?',
        opts:[
          {nat:'Το δροσερό αεράκι της θάλασσας με γεμίζει ενέργεια και αισιοδοξία!',rd:'토 드로세로 아에라키 티스 탈라사스 메 게미지 에네르기아 케 에시오독시아!',ko:'시원한 바닷바람이 제게 에너지와 희망을 가득 채워주네요!',ok:true,words:[{w:'γεμίζω ενέργεια',r:'게미조 에네르기아',k:'에너지를 가득 채우다'},{w:'αισιοδοξία',r:'에시오독시아',k:'밝은 낙관주의'}]},
          {nat:'Δεν μου αρέσει καθόλου η θάλασσα.',rd:'덴 무 아레시 이 탈라사.',ko:'바다 선장님께 아쉬운 말이에요!'},
          {nat:'Θέλω ένα ζεστό παλτό για το χιόνι.',rd:'텔로 에나 제스토 팔토.',ko:'화창한 해변 날씨와 맞지 않아요!'}
        ]
      },
      {
        name:'Alex (알렉스)', badge:'거리 음악가', topic:'🎸 새해 다짐·칼란다',
        greet:'Παίζω αυτή τη μελωδία για να καλωσορίσουμε το 2027 με χαμόγελο! Τα ελληνικά κάλαντα φέρνουν καλή τύχη σε κάθε σπίτι.',
        greetRd:'페조 아프티 티 멜로디아 야 나 칼로소리수메 토 디오 힐리아데스 이코시 엡타!',
        greetKo:'미소로 2027년을 맞이하길 바라며 이 선율을 연주해요! 그리스의 새해 축가(칼란다)는 집집마다 행운을 불러온답니다.',
        words:[{w:'καλωσορίζω',r:'칼로소리조',k:'반갑게 맞이하다'},{w:'καλή τύχη',r:'칼리 티히',k:'좋은 행운'}],
        midAsk:'🎸 2027년에 꼭 이루고 싶은 알렉스 씨의 계획은 뭔가요?',
        mid:'Θέλω να ταξιδέψω σε δέκα χώρες γράφοντας μουσική εμπνευσμένη από τους ανθρώπους που συναντώ. Εσύ τι ονειρεύεσαι για το 2027;',
        midRd:'텔로 나 탁시뎁소 세 데카 호레스 그라폰타스 무시키!',
        midKo:'열 나라를 여행하며 만나는 사람들에게 영감을 받아 음악을 쓰고 싶어요. 당신은 2027년에 무엇을 꿈꾸나요?',
        midWords:[{w:'εμπνευσμένος',r:'엠프네프스메노스',k:'영감을 받은'},{w:'ονειρεύομαι',r:'오니레보메',k:'꿈꾸다'}],
        q:'그리스어로 2027년 새해의 건강과 행복을 기원하면?',
        opts:[
          {nat:'Καλή Χρονιά 2027! Εύχομαι υγεία, δημιουργικότητα και αμέτρητες χαρές!',rd:'칼리 흐로니아 디오 힐리아데스 이코시 엡타! 에프호메 이기아 케 하레스!',ko:'2027 새해 복 많이 받으세요! 건강과 창의력, 끝없는 기쁨을 기원해요!',ok:true,words:[{w:'δημιουργικότητα',r:'디미우르기코티타',k:'창의력'},{w:'αμέτρητες χαρές',r:'아메트리테스 하레스',k:'헤아릴 수 없이 많은 기쁨'}]},
          {nat:'Πού είναι το πλησιέστερο φαρμακείο;',rd:'푸 이네 토 파르마키오?',ko:'약국 묻는 표현이에요!'},
          {nat:'Καληνύχτα, πάω για ύπνο τώρα.',rd:'칼리니흐타, 파오 야 이프노.',ko:'화창한 아침이에요!'}
        ]
      }
    ]
  },
  {
    id:'tr', flag:'🇹🇷', name:'카파도키아', country:'튀르키예', lat:38.64, lon:34.83,
    lang:'tr-TR', langName:'튀르키예어', voice:'Charon',
    weatherTag:'🌤️ 동틀 녘 · 붉은 협곡 새벽', weatherType:'clear', isNight:false,
    songName:'Üsküdar’a Gider İken 전통 선율', missionLabel:'🔥 열기구 버너 점화하기',
    npcs:[
      {
        name:'Emre (엠레)', badge:'열기구 파일럿', topic:'🎈 협곡·열기구 비행',
        greet:'Günaydın! Rüzgâr tam kıvamında, birazdan yüzlerce sıcak hava balonu peri bacalarının üzerinden gökyüzüne süzülecek!',
        greetRd:'귀나이든! 뤼즈갸르 탐 크바믄다, 시작 하바 발로누 페리 바잘라르 위제린덴 쉬쥘레젝!',
        greetKo:'좋은 아침! 바람이 딱 알맞아서 곧 수백 개의 열기구가 요정의 굴뚝 협곡 위로 하늘을 수놓을 거예요!',
        words:[{w:'peri bacaları',r:'페리 바잘라르',k:'요정의 굴뚝(카파도키아 버섯 바위)'},{w:'süzülmek',r:'쉬쥘멕',k:'하늘을 유유히 떠다니다'}],
        midAsk:'🎈 이 독특한 버섯 바위 협곡은 어떻게 생겨났나요?',
        mid:'Milyonlarca yıl önce volkanik küller rüzgâr ve yağmurla aşınarak bu masalsı vadiyi şekillendirdi. Sabırla zamanın yarattığı en büyük sanat eseri!',
        midRd:'볼카닉 퀼레르 뤼즈갸르라 아슈나락 부 마살스 바디이 셰킬렌디르디!',
        midKo:'수백만 년 전 화산재가 바람과 비에 깎여 이 동화 같은 계곡을 빚어냈어요. 시간과 인내가 만든 최고의 예술 작품이죠!',
        midWords:[{w:'masalsı vadi',r:'마살스 바디',k:'동화 속 같은 계곡'},{w:'sanat eseri',r:'사나트 에세리',k:'예술 작품'}],
        q:'열기구가 떠오르는 카파도키아의 새벽에 감탄하면?',
        opts:[
          {nat:'Gökyüzündeki renkli balonlar gerçekten nefes kesici bir manzara!',rd:'괴크위쥔데키 렝클리 발론라르 네페스 케시지 비르 만자라!',ko:'하늘 가득한 알록달록 열기구가 정말 숨 막히게 멋진 장관이네요!',ok:true,words:[{w:'nefes kesici',r:'네페스 케시지',k:'숨이 멎을 듯한'},{w:'manzara',r:'만자라',k:'전망, 장관'}]},
          {nat:'Bu şehirde çok fazla gökdelen var.',rd:'부 셰히르데 촉 괴크델렌 바르.',ko:'카파도키아는 고층빌딩이 아니라 협곡이에요!'},
          {nat:'Denizde yüzmek için geldim.',rd:'데니즈데 위즈멕 이친 겔딤.',ko:'여기는 내륙 협곡 지대예요!'}
        ]
      },
      {
        name:'Aylin (아일린)', badge:'카펫 상인', topic:'🧿 전통 카펫·악마의 눈',
        greet:'Hoş geldin! Anadolu kilimlerindeki her desen bir dileği anlatır; yanındaki mavi nazar boncuğu ise seni kem gözlerden korur.',
        greetRd:'호슈 겔딘! 아나톨루 킬림레린데키 헤르 데센 비르 딜레이 안라트르; 나자르 본주우 세니 코루르!',
        greetKo:'어서 오세요! 아나톨리아 킬림 카펫의 모든 문양은 소원을 담고 있고, 옆의 파란 악마의 눈은 나쁜 시선으로부터 당신을 지켜 줘요.',
        words:[{w:'desen',r:'데센',k:'전통 직물의 문양/패턴'},{w:'nazar boncuğu',r:'나자르 본주우',k:'행운을 지키는 파란 악마의 눈 부적'}],
        midAsk:'🧿 튀르키예 사람들이 손님에게 홍차(차이)를 꼭 대접하는 이유는 뭔가요?',
        mid:'Bizde bir bardak sıcak çay paylaşmak dostluğun ilk adımıdır. Kalpten gelen samimiyet mesafeleri hemen ortadan kaldırır!',
        midRd:'비르 바르닥 스작 차이 파일라슈막 도스틀룬 일크 아드므드르!',
        midKo:'우리 문화에선 따뜻한 홍차 한 잔을 나누는 게 우정의 첫걸음이에요. 진심 어린 다정함이 거리감을 단번에 없애 주거든요!',
        midWords:[{w:'dostluk',r:'도스틀룩',k:'우정'},{w:'samimiyet',r:'사미미예트',k:'진정성, 다정함'}],
        q:'따뜻한 튀르키예 환대에 감사와 덕담을 전하면?',
        opts:[
          {nat:'Misafirperverliğiniz için çok teşekkürler, 2027 size bol bereket getirsin!',rd:'미사피르페르베를리이니스 이친 촉 테셰퀴를레르, 이키 빈 이르미 예디 볼 베레케트 게티르신!',ko:'따뜻한 환대 정말 감사드려요, 2027년에 풍성한 복이 가득하시길!',ok:true,words:[{w:'misafirperverlik',r:'미사피르페르베를릭',k:'손님을 극진히 대접하는 환대'},{w:'bereket',r:'베레케트',k:'풍요와 축복'}]},
          {nat:'Bu halı hiç ilgimi çekmiyor.',rd:'부 할르 일기미 체키미요르.',ko:'상인에게 실례되는 표현이에요!'},
          {nat:'Otobüs durağı nerede acaba?',rd:'오토뷔스 두라으 네레데?',ko:'버스 정류장 묻는 말이에요!'}
        ]
      },
      {
        name:'Kerem (케렘)', badge:'여행작가', topic:'✍️ 2027 계획·민요',
        greet:'Arka planda çalan „Üsküdar’a Gider İken“ melodisiyle 2027 seyahat günlüğümün ilk sayfasını yazıyorum!',
        greetRd:'위스퀴다라 기데르 이켄 멜로디시일레 이키 빈 이르미 예디 세야하트 귄뤼으뉘 야즈요룸!',
        greetKo:'배경에 흐르는 「위스퀴다르 가는 길」 선율을 들으며 2027년 여행 일기의 첫 페이지를 적고 있어요!',
        words:[{w:'seyahat günlüğü',r:'세야하트 귄뤼으',k:'여행 일기장'},{w:'ilk sayfa',r:'일크 사이파',k:'첫 페이지(새 시작)'}],
        midAsk:'✍️ 2027년 일기 첫 장에 어떤 목표를 적으셨나요?',
        mid:'„Korkuların yerine merakı seç!“ diye yazdım. Yeni yılda her fırsatı cesaretle değerlendirmek istiyorum.',
        midRd:'코르쿨라른 예리네 메라크 세치! 헤르 프르사트 제사레틀레 데에를렌디르멕 이스티요룸!',
        midKo:'"두려움 대신 호기심을 선택하자!"라고 적었어요. 새해에는 찾아오는 모든 기회를 용기 있게 붙잡고 싶거든요.',
        midWords:[{w:'merak',r:'메락',k:'호기심'},{w:'fırsatı değerlendirmek',r:'프르사트 데에를렌디르멕',k:'기회를 소중히 살리다'}],
        q:'튀르키예어로 2027년 새해의 평온과 성공을 응원하면?',
        opts:[
          {nat:'Mutlu yıllar 2027! Yeni yıl sana huzur, cesaret ve unutulmaz anılar getirsin!',rd:'무틀루 일라르 이키 빈 이르미 예디! 예니 일 사나 후주르 베 제사레트 게티르신!',ko:'2027 새해 복 많이 받으세요! 새해가 평온과 용기, 잊지 못할 추억을 선사하길!',ok:true,words:[{w:'huzur',r:'후주르',k:'마음의 평온'},{w:'unutulmaz anılar',r:'우누툴마즈 아늘라르',k:'잊지 못할 추억들'}]},
          {nat:'Kalemim kırıldı, yazamıyorum.',rd:'칼레밈 크를드.',ko:'새해 응원이 아니에요!'},
          {nat:'Saat kaçta akşam yemeği yiyoruz?',rd:'사아트 카치타 악샴 예메이?',ko:'저녁 식사 시간 질문이에요!'}
        ]
      }
    ]
  },
  {
    id:'jp', flag:'🇯🇵', name:'후지산 오층탑', country:'일본', lat:35.50, lon:138.80,
    lang:'ja-JP', langName:'일본어', voice:'Autonoe',
    weatherTag:'🌧️ 새벽 · 촉촉한 여우비', weatherType:'rain', isNight:false,
    songName:'さくら (사쿠라) 정월 고토 선율', missionLabel:'🎋 신사 오미쿠지 운세 뽑기',
    npcs:[
      {
        name:'結衣 (유이)', badge:'후지산 가이드', topic:'⛩️ 여우비·참배길',
        greet:'おはようございます！しとしと降る朝雨に濡れた石畳と赤い鳥居、その向こうにそびえる富士山は格別の風情がありますね。',
        greetRd:'오하요 고자이마스! 시토시토 후루 아사아메니 누레타 이시다타미토 아카이 토리이, 후지산와 카쿠베츠노 후제이가 아리마스네!',
        greetKo:'좋은 아침이에요! 촉촉이 내리는 새벽 여우비에 젖은 돌길과 붉은 도리이, 그 너머 솟은 후지산은 정말 각별한 운치가 있네요.',
        words:[{w:'しとしと降る',r:'시토시토 후루',k:'(비가) 조용하고 촉촉하게 내리다'},{w:'石畳',r:'이시다타미',k:'돌을 깔아 만든 참배길'},{w:'格別の風情',r:'카쿠베츠노 후제이',k:'남다른 깊은 운치'}],
        midAsk:'⛩️ 도리이 문을 지나 신사에 참배할 때 어떤 예절이 있나요?',
        mid:'鳥居をくぐる前に軽く一礼し、参道の真ん中は神様の通り道なので少し端を歩くのが日本の美しいマナーなんです。',
        midRd:'토리이오 쿠구루 마에니 카루쿠 이치레이시, 산도노 하시오 아루쿠노가 마나난데스!',
        midKo:'도리이를 지나기 전 가볍게 목례하고, 참배길 한가운데는 신이 다니는 길이라 살짝 가장자리로 걷는 게 일본의 아름다운 예절이에요.',
        midWords:[{w:'一礼する',r:'이치레이스루',k:'가볍게 허리 숙여 인사하다'},{w:'参道',r:'산도',k:'신사로 이어지는 참배길'}],
        q:'비에 젖은 후지산 신사의 운치를 일본어로 감탄하면?',
        opts:[
          {nat:'雨に濡れた五重塔と富士山の佇まいに心が洗われるようです！',rd:'아메니 누레타 고주노토토 후지산노 타타즈마이니 코코로가 아라와레루 요데스!',ko:'비에 젖은 오층탑과 후지산의 자태에 마음이 맑게 씻기는 것 같아요!',ok:true,words:[{w:'佇まい',r:'타타즈마이',k:'고즈넉한 자태·분위기'},{w:'心が洗われる',r:'코코로가 아라와레루',k:'마음이 맑게 정화되다'}]},
          {nat:'新幹線はどのホームから出ますか？',rd:'신칸센와 도노 호무카라 데마스카?',ko:'신칸센 승강장 질문이에요!'},
          {nat:'ここは砂漠のように乾燥していますね。',rd:'코코와 사바쿠노 요니 칸소시테이마스네.',ko:'지금은 촉촉하게 비가 내리고 있어요!'}
        ]
      },
      {
        name:'健司 (켄지)', badge:'오미쿠지 관리인', topic:'🎋 정월 운세·에마',
        greet:'いらっしゃいませ！新年の運試しに、おみくじを引いてみませんか？良い結果でもそうでなくても、前向きな指針になりますよ。',
        greetRd:'이랏샤이마세! 신넨노 운다메시니 오미쿠지오 히이테 미마센카?',
        greetKo:'어서 오세요! 새해 운을 점쳐 보려 오미쿠지 뽑아 보시겠어요? 결과가 어떻든 한 해를 긍정적으로 여는 지침이 된답니다.',
        words:[{w:'運試し',r:'운다메시',k:'운을 시험해 보기'},{w:'前向きな指針',r:'마에무키나 시신',k:'긍정적인 길잡이/지침'}],
        midAsk:'🎋 만약 오미쿠지에서 아쉬운 운세가 나오면 어떻게 하나요?',
        mid:'境内の結び所に結んで帰れば、災いを神様に預けて運気を好転させられると言われています。絵馬に目標を書くのもおすすめですよ！',
        midRd:'무스비도코로니 무슨데 카에레바, 운키오 코텐사세라레루토 이와레테이마스!',
        midKo:'경내 매듭대에 묶고 가면 액운을 신께 맡기고 운을 좋게 바꿀 수 있다고 해요. 에마 소원패에 목표를 적는 것도 추천해요!',
        midWords:[{w:'好転させる',r:'코텐사세루',k:'상황이나 운을 좋은 쪽으로 돌리다'},{w:'絵馬',r:'에마',k:'소원을 적어 거는 나무 패'}],
        q:'정중하고 기분 좋게 오미쿠지에 도전하겠다고 말하면?',
        opts:[
          {nat:'ぜひ引いてみたいです！2027年が良いご縁に恵まれますように！',rd:'제히 히이테 미타이데스! 니센니주나나넨가 요이 고엔니 메구마레마스요니!',ko:'꼭 뽑아 보고 싶어요! 2027년에 좋은 인연이 가득하길 바랍니다!',ok:true,words:[{w:'ご縁に恵まれる',r:'고엔니 메구마레루',k:'좋은 인연·기회의 복을 누리다'},{w:'ぜひ',r:'제히',k:'꼭, 기꺼이'}]},
          {nat:'お釣りはいりません。',rd:'오츠리와 이리마센.',ko:'계산대 표현이에요!'},
          {nat:'おみくじは食べられますか？',rd:'오미쿠지와 타베라레마스카?',ko:'오미쿠지는 종이 운세예요!'}
        ]
      },
      {
        name:'遥 (하루카)', badge:'일본 대학생', topic:'🌸 2027 목표·사쿠라',
        greet:'琴の「さくら」の音色を聞いていると背筋が伸びますね！私は2027年、憧れの語学資格に合格して世界に羽ばたきたいんです！',
        greetRd:'코토노 사쿠라노 네이로오 키이테이루토 세스지가 노비마스네! 니센니주나나넨 세카이니 하바타키타인데스!',
        greetKo:'고토의 「사쿠라」 선율을 들으니 자세가 절로 곧아지네요! 저는 2027년에 꿈꾸던 어학 자격에 합격해 세계로 날아오르고 싶어요!',
        words:[{w:'背筋が伸びる',r:'세스지가 노비루',k:'마음이 다잡아져 자세가 곧아지다'},{w:'世界に羽ばたく',r:'세카이니 하바타쿠',k:'세계를 향해 힘차게 날아오르다'}],
        midAsk:'🌸 수험이나 자격증 공부를 꾸준히 이어가는 비결이 있나요?',
        mid:'完璧を目指しすぎず、今日覚えた三つの単語を声に出して使うこと！小さな達成感の積み重ねが、春に満開の花を咲かせてくれますよ。',
        midRd:'치이사나 탓세이칸노 츠미카사네가 하루니 만카이노 하나오 사카세테 쿠레마스요!',
        midKo:'완벽만 고집하지 말고 오늘 외운 단어 3개를 소리 내어 써 보는 거예요! 작은 성취가 쌓이면 봄에 만개한 꽃을 피워 주죠.',
        midWords:[{w:'達成感',r:'탓세이칸',k:'성취감'},{w:'積み重ね',r:'츠미카사네',k:'차곡차곡 쌓아 올림'}],
        q:'서로의 2027년 도약을 따뜻하게 응원하는 일본어는?',
        opts:[
          {nat:'あけましておめでとうございます！お互い2027年に大きく飛躍しましょう！',rd:'아케마시테 오메데토 고자이마스! 오타가이 니센니주나나넨니 오키쿠 히야쿠시마쇼!',ko:'새해 복 많이 받으세요! 우리 서로 2027년에 크게 도약해 봐요!',ok:true,words:[{w:'お互い',r:'오타가이',k:'서로, 피차'},{w:'大きく飛躍する',r:'오키쿠 히야쿠스루',k:'크게 도약하다'}]},
          {nat:'ごちそうさまでした、満腹です！',rd:'고치소사마데시타, 만푸쿠데스!',ko:'식사 후 인사예요!'},
          {nat:'昨日は雨が降りませんでした。',rd:'키노와 아메가 후리마센데시타.',ko:'응원 인사가 아니에요!'}
        ]
      }
    ]
  },
  {
    id:'id', flag:'🇮🇩', name:'발리 천국의 문', country:'인도네시아', lat:-8.39, lon:115.63,
    lang:'id-ID', langName:'인도네시아어', voice:'Sulafat',
    weatherTag:'🌦️ 열대 일출 · 지나가는 스콜', weatherType:'rain', isNight:false,
    songName:'발리 전통 가믈란 명상 선율', missionLabel:'🪷 거울 연못 꽃잎 등불 띄우기 & 수영',
    npcs:[
      {
        name:'Agung (아궁)', badge:'사원 안내인', topic:'⛩️ 천국의 문·조화',
        greet:'Selamat pagi! Hujan tropis yang ringan membuat kolam cermin di depan Gerbang Surga berkilau bagaikan kristal!',
        greetRd:'슬라맛 빠기! 후잔 뜨로삐스 양 링안 믐부앗 꼴람 쩨르민 베르낄라우 바가이깐 끄리스딸!',
        greetKo:'좋은 아침! 가벼운 열대 소나기 덕분에 천국의 문 앞 거울 연못이 수정처럼 반짝이고 있어요!',
        words:[{w:'hujan tropis',r:'후잔 뜨로삐스',k:'열대 소나기(스콜)'},{w:'berkilau',r:'베르낄라우',k:'영롱하게 반짝이다'}],
        midAsk:'⛩️ 천국의 문이 좌우 대칭으로 갈라져 있는 이유는 무엇인가요?',
        mid:'Candi Bentar melambangkan keseimbangan antara terang dan gelap, manusia dan alam. Di Bali kami menyebut filosofi harmonis ini „Tri Hita Karana“.',
        midRd:'짠디 벤따르 믈람방깐 끄스임방안 안따라 떼랑 단 글랍, 마누시아 단 알람!',
        midKo:'갈라진 석문(짠디 벤타르)은 빛과 어둠, 인간과 자연의 균형을 상징해요. 발리에선 이 조화의 철학을 "트리 히타 카라나"라고 부른답니다.',
        midWords:[{w:'keseimbangan',r:'끄스임방안',k:'균형과 조화'},{w:'melambangkan',r:'믈람방깐',k:'상징하다'}],
        q:'발리 사원의 평화로운 조화에 감탄하는 인도네시아어는?',
        opts:[
          {nat:'Suasana di sini begitu damai dan membuat hati terasa seimbang kembali!',rd:'수아사나 디 시니 브기뚜 다마이 단 믐부앗 하띠 떼라사 스임방!',ko:'이곳 분위기가 정말 평화로워서 마음이 다시 균형을 찾는 기분이에요!',ok:true,words:[{w:'suasana',r:'수아사나',k:'분위기, 정취'},{w:'damai',r:'다마이',k:'평화로운'}]},
          {nat:'Di sini saljunya sangat tebal dan dingin.',rd:'디 시니 살주냐 상앗 뜨발.',ko:'발리는 따뜻한 열대 섬이에요!'},
          {nat:'Tolong antar saya ke stasiun kereta bawah tanah.',rd:'똘롱 안따르 사야 끄 스따시운.',ko:'발리엔 지하철이 없어요!'}
        ]
      },
      {
        name:'Putri (푸트리)', badge:'꽃잎 장인', topic:'🪷 꽃잎 등불·감사',
        greet:'Lihatlah rintik hujan yang menari di atas kelopak bunga! Setiap pagi kami merangkai Canang Sari sebagai wujud rasa syukur.',
        greetRd:'리핫라 린띡 후잔 양 므나리 디 아따스 끌로빡 붕아! 우줏 라사 슈꾸르!',
        greetKo:'꽃잎 위에서 춤추는 빗방울을 보세요! 매일 아침 우리는 감사의 표시로 정성스레 꽃 바구니(차낭 사리)를 엮는답니다.',
        words:[{w:'rintik hujan',r:'린띡 후잔',k:'토독토독 떨어지는 빗방울'},{w:'wujud rasa syukur',r:'우줏 라사 슈꾸르',k:'감사의 마음을 담은 표현'}],
        midAsk:'🪷 물 위에 꽃잎 등불을 띄울 땐 어떤 마음을 담나요?',
        mid:'Saat melepaskan lentera bunga ke air, kita melepas beban tahun lalu dan membuka hati untuk keberkahan baru di tahun 2027.',
        midRd:'사앗 믈르빠스깐 렌떼라 붕아 끄 아이르, 끼따 믈르빠스 브반 따훈 랄루!',
        midKo:'꽃잎 등불을 물에 띄워 보낼 땐 지난 해의 무거운 짐을 내려놓고, 2027년의 새로운 축복을 맞을 마음을 여는 거예요.',
        midWords:[{w:'melepas beban',r:'믈르빠스 브반',k:'마음의 무거운 짐을 내려놓다'},{w:'keberkahan',r:'끄베르까한',k:'축복, 은혜'}],
        q:'감사와 평온의 마음을 담아 따뜻하게 답하면?',
        opts:[
          {nat:'Tradisi yang sungguh menyentuh! Saya juga ingin memulai 2027 dengan hati penuh syukur.',rd:'뜨라디시 양 숭구 므년뚜! 사야 주가 잉인 므물라이 두아 리부 두아 뿔루 뚜주 등안 하띠 쁘누 슈꾸르.',ko:'정말 감동적인 전통이네요! 저도 감사함 가득한 마음으로 2027년을 시작하고 싶어요.',ok:true,words:[{w:'menyentuh',r:'므년뚜',k:'마음을 울리는, 감동적인'},{w:'penuh syukur',r:'쁘누 슈꾸르',k:'감사함으로 가득 찬'}]},
          {nat:'Hujan ini sangat menyebalkan, saya marah.',rd:'후잔 이니 상앗 므녀발깐.',ko:'감사의 분위기와 어울리지 않아요!'},
          {nat:'Berapa harga sewa mobil per hari?',rd:'브라빠 하르가 세와 모빌?',ko:'렌터카 가격 질문이에요!'}
        ]
      },
      {
        name:'Raka (라카)', badge:'발리 서퍼', topic:'🌊 2027 도전·가믈란',
        greet:'Alunan Gamelan ini bikin pikiran super tenang sebelum aku menghadapi ombak besar! Tahun 2027 aku bertekad menaklukkan tantangan baru!',
        greetRd:'알루난 가믈란 이니 비낀 삐끼란 수뻐르 떼낭! 따훈 두아 리부 두아 뿔루 뚜주 아꾸 베르떼깟!',
        greetKo:'이 가믈란 선율은 큰 파도를 맞서기 전 마음을 초연하게 다잡아 줘요! 2027년엔 새로운 도전을 정복하겠다고 결심했죠!',
        words:[{w:'menghadapi ombak',r:'믕하다삐 옴박',k:'거센 파도에 당당히 맞서다'},{w:'bertekad',r:'베르떼깟',k:'굳게 결심하다'}],
        midAsk:'🌊 2027년에 두려움을 이겨내는 라카 씨만의 꿀팁이 있나요?',
        mid:'Jangan takut jatuh dari papan selancar—setiap kali bangkit lagi, kita jadi jauh lebih kuat. Nikmati saja prosesnya di tahun 2027!',
        midRd:'장안 따꿋 자뚜, 스띠압 깔리 방낏 라기 끼따 자디 레비 꾸앗! 닉마띠 사자 쁘로세스냐!',
        midKo:'보드에서 떨어지는 걸 두려워 마세요—다시 일어설 때마다 훨씬 더 강해지거든요. 2027년엔 그 과정 자체를 즐겨 봐요!',
        midWords:[{w:'bangkit lagi',r:'방낏 라기',k:'다시 힘차게 일어서다'},{w:'nikmati prosesnya',r:'닉마띠 쁘로세스냐',k:'과정 자체를 즐기다'}],
        q:'인도네시아어로 2027년 용기와 소원 성취를 응원하면?',
        opts:[
          {nat:'Selamat Tahun Baru 2027! Semoga keberanian dan kebahagiaan selalu menyertaimu!',rd:'슬라맛 따훈 바루 두아 리부 두아 뿔루 뚜주! 스모가 끄브라니안 단 끄바하기아안 슬랄루 므녀르따이무!',ko:'2027 새해 복 많이 받으세요! 용기와 행복이 늘 당신과 함께하길!',ok:true,words:[{w:'keberanian',r:'끄브라니안',k:'용기'},{w:'menyertai',r:'므녀르따이',k:'늘 곁에 함께하다'}]},
          {nat:'Saya tidak bisa berenang sama sekali, sampai jumpa.',rd:'사야 띠닥 비사 브르낭.',ko:'새해 응원이 아니에요!'},
          {nat:'Di mana letak apotek terdekat?',rd:'디 마나 르딱 아뽀떽?',ko:'약국 묻는 표현이에요!'}
        ]
      }
    ]
  }
];

function getSpot(id) { return WORLD_SPOTS.find(s => s.id === id) || WORLD_SPOTS[0]; }