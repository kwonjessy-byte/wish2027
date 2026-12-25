// =================================================
// engine.js (v2)
// 1. 동기 자동재생 + 화음/베이스 + 볼륨 3배 UP
// 2. Gemini 실제 성우 TTS (gemini-2.5-flash-preview-tts) + 캐싱 + 브라우저 음성 폴백
// 3. 10개국 숫자 원어민 철자 100% 변환
// 4. 고3(B1~B2) 고급 실전 회화 + 노래 유래 소개 + 뒤집기 단어·숙어 칩 + AI 새 문장
// 5. 무료 Gemini AI 실시간 자유대화 + 불꽃놀이/눈/맑음 날씨 제어
// =================================================

const WORLD_SPOTS = [
  {
    id:'kr', flag:'🇰🇷', name:'정동진', country:'한국', lat:37.69, lon:129.03,
    lang:'ko-KR', langName:'한국어', voice:'Kore',
    outfit:'까만 롱패딩 + 빨간 목도리', ceremony:'동해 바다 향해 소원 외치기 & 타종',
    songName:'전통 아리랑 오르골', missionLabel:'🍲 따뜻한 떡국 나눠주기',
    npc:{
      name:'박 역장님', badge:'정동진',
      greet:'매서운 새벽 바닷바람 속에서도 이렇게 첫 해를 기다리니 가슴이 벅차오르네요! 지금 역광장에 울려 퍼지는 이 구슬픈 듯 따뜻한 가락이 들리시나요?',
      greetRd:'매서운 새벽 바닷바람 속에서도 첫 해를 기다리니 가슴이 벅차오르네요!',
      greetKo:'동해 새벽 일출을 기다리는 설렘과 반가운 새해 첫인사',
      words:[
        {w:'매섭다',r:'매섭따',k:'바람·추위가 매우 세차고 차갑다'},
        {w:'벅차오르다',r:'벅차오르다',k:'감동이나 기쁨이 가슴 가득 차다'},
        {w:'가락',r:'가락',k:'전통 노래의 선율과 리듬'}
      ],
      carolAsk:'지금 흐르는 곡은 유네스코 인류무형문화유산인 「아리랑」이에요. 기쁨과 애환을 넘어 고개를 넘는 우리 삶의 모든 순간을 어루만져 주는 민요라, 새해 소망을 빌 때면 늘 이 선율로 마음을 모으곤 합니다.',
      carolRd:'아리랑은 우리 삶의 모든 순간을 어루만져 주는 민요예요.',
      carolKo:'정동진에 흐르는 민요 「아리랑」의 유래와 감성',
      carolWords:[
        {w:'애환',r:'애환',k:'슬픔과 기쁨이 뒤섞인 감정'},
        {w:'어루만지다',r:'어루만지다',k:'지친 마음을 부드럽게 위로하다'},
        {w:'마음을 모으다',r:'마음을 모으다',k:'여럿이 같은 뜻과 바람을 품다'}
      ],
      wishLine:'긴 밤이 지나면 반드시 수평선 너머로 붉은 해가 떠오르듯, 2027년에는 그동안 공들여 온 노력들이 찬란한 결실을 맺기를 진심으로 기원합니다!',
      wishRd:'이천이십칠년에는 공들여 온 노력들이 찬란한 결실을 맺길 기원합니다!',
      wishKo:'역장님이 전하는 2027년 새해 덕담',
      wishWords:[
        {w:'공들이다',r:'공드리다',k:'정성과 노력을 아끼지 않고 쏟다'},
        {w:'찬란하다',r:'찰란하다',k:'눈부시게 밝고 아름답다'},
        {w:'결실을 맺다',r:'결실을 맺따',k:'노력이 좋은 결과로 이루어지다'}
      ],
      q:'동해 첫 일출 앞에서 품격 있고 따뜻하게 건네는 새해 덕담은?',
      opts:[
        {nat:'지난 한 해 정말 애쓰셨고, 2027년에는 뜻하신 모든 일이 술술 풀리길 바랍니다!',rd:'이천이십칠년에는 뜻하신 모든 일이 술술 풀리길 바랍니다!',ko:'노고를 위로하며 새해 성취를 비는 격조 있는 덕담',ok:true,
         words:[{w:'애쓰다',r:'애쓰다',k:'힘과 정성을 들여 노력하다'},{w:'술술 풀리다',r:'술술 풀리다',k:'막힘 없이 순조롭게 해결되다'}]},
        {nat:'한가위 보름달처럼 풍성한 추석 보내세요!',rd:'한가위 추석 보내세요!',ko:'계절이 다른 추석 인사예요!'},
        {nat:'오늘 밤도 안녕히 주무세요!',rd:'안녕히 주무세요!',ko:'지금은 새해 아침 해돋이예요!'}
      ],
      bonus:[
        {nat:'동해의 첫 햇살이 올 한 해를 환하게 비춰 줄 거라고 믿어 의심치 않아요!',rd:'동해의 첫 햇살이 올 한 해를 환하게 비춰 줄 거라고 믿어 의심치 않아요!',ko:'강한 확신과 기대를 담은 새해 표현',
         words:[{w:'믿어 의심치 않다',r:'미더 의심치 안타',k:'조금도 의심 없이 굳게 믿다'},{w:'환하게 비추다',r:'화나게 비추다',k:'밝은 빛으로 앞길을 밝혀주다'}]}
      ]
    }
  },
  {
    id:'us', flag:'🇺🇸', name:'뉴욕 타임스퀘어', country:'미국', lat:40.76, lon:-73.98,
    lang:'en-US', langName:'영어', voice:'Puck',
    outfit:'루돌프 못생긴 크리스마스 니트 + 빨간 리본', ceremony:'5·4·3·2·1 볼 드롭 카운트다운 & 불꽃놀이!',
    songName:'Jingle Bells (징글벨) 오르골', missionLabel:'🎉 브로드웨이 컨페티 대포 쏘기',
    npc:{
      name:'Emma (엠마)', badge:'뉴요커',
      greet:'Whoa, can you feel the electric energy in Times Square tonight? Even in the freezing snow, everyone is bursting with excitement for 2027—listen to that classic melody!',
      greetRd:'우와, 캔 유 필 디 일렉트릭 에너지 인 타임스퀘어 투나잇? 에브리원 이즈 버스팅 위드 익사이트먼트 포 투웬티 투웬티세븐!',
      greetKo:'와, 오늘 밤 타임스퀘어의 짜릿한 열기가 느껴지나요? 매서운 눈 속에서도 모두가 2027년을 향한 설렘으로 들떠 있어요—저 클래식한 멜로디 좀 들어보세요!',
      words:[
        {w:'electric energy',r:'일렉트릭 에너지',k:'전율이 흐를 만큼 짜릿한 열기'},
        {w:'bursting with excitement',r:'버스팅 위드 익사이트먼트',k:'설렘이 터져 나올 듯 가득한'},
        {w:'freezing',r:'프리징',k:'꽁꽁 얼어붙을 듯이 추운'}
      ],
      carolAsk:'You are listening to "Jingle Bells," composed back in 1857! Originally written for Thanksgiving sleigh rides, it became the ultimate winter anthem that lifts everyone’s spirits across New York.',
      carolRd:'유 아 리스닝 투 징글 벨스, 컴포즈드 백 인 에이틴 피프티세븐! 잇 비케임 디 얼티밋 윈터 앤섬 댓 리프츠 에브리원스 스피리츠!',
      carolKo:'지금 듣는 곡은 1857년에 작곡된 「징글벨」이에요! 원래 추수감사절 썰매 노래였는데, 지금은 뉴욕 전역의 기분을 띄워주는 최고의 겨울 찬가가 됐죠.',
      carolWords:[
        {w:'composed back in',r:'컴포즈드 백 인',k:'~년 거슬러 올라가 작곡된'},
        {w:'ultimate anthem',r:'얼티밋 앤섬',k:'최고의 대표 찬가/축가'},
        {w:'lift one’s spirits',r:'리프트 원스 스피리츠',k:'기운을 북돋우다, 기분을 띄우다'}
      ],
      wishLine:'No matter what hurdles came your way last year, I truly hope 2027 brings you bold breakthroughs and unforgettable moments!',
      wishRd:'노 매터 왓 허들스 케임 유어 웨이 라스트 이어, 아이 트룰리 호프 투웬티 투웬티세븐 브링스 유 볼드 브레이크스루스!',
      wishKo:'작년에 어떤 장애물이 있었든, 2027년에는 대담한 돌파구와 잊지 못할 순간들이 찾아오길 진심으로 바라요!',
      wishWords:[
        {w:'no matter what',r:'노 매터 왓',k:'무엇이 ~하더라도'},
        {w:'hurdle',r:'허들',k:'넘어야 할 장애물, 난관'},
        {w:'breakthrough',r:'브레이크스루',k:'획기적인 돌파구, 큰 진전'}
      ],
      q:'타임스퀘어 카운트다운 직후, 멋지게 새해를 축복하는 영어 표현은?',
      opts:[
        {nat:'Cheers to 2027! May all your wildest dreams finally come true!',rd:'치어스 투 투웬티 투웬티세븐! 메이 올 유어 와일디스트 드림스 파이널리 컴 트루!',ko:'2027년을 위하여! 당신의 가장 원대한 꿈이 마침내 이루어지길!',ok:true,
         words:[{w:'Cheers to ~',r:'치어스 투',k:'~을 위하여 건배/축하해요'},{w:'wildest dreams',r:'와일디스트 드림스',k:'가장 크고 원대한 꿈'}]},
        {nat:'I am running late for the afternoon subway.',rd:'아이 엠 러닝 레이트 포 디 애프터눈 서브웨이.',ko:'오후 지하철에 늦고 있어요(상황이 맞지 않아요).'},
        {nat:'Could you pass me the salt, please?',rd:'쿠드 유 패스 미 더 솔트, 플리즈?',ko:'소금 좀 건네주시겠어요?(식사 표현이에요).'}
      ],
      bonus:[
        {nat:'Let’s leave every regret behind and step into 2027 with our heads held high!',rd:'레츠 리브 에브리 리그렛 비하인드 앤 스텝 인투 투웬티 투웬티세븐 위드 아워 헤즈 헬드 하이!',ko:'모든 아쉬움은 뒤로하고 당당하게 2027년으로 걸어 들어가요!',
         words:[{w:'leave ~ behind',r:'리브 ~ 비하인드',k:'~을 뒤에 남겨두다, 털어버리다'},{w:'with one’s head held high',r:'위드 원스 헤드 헬드 하이',k:'고개를 빳빳이 들고 당당하게'}]}
      ]
    }
  },
  {
    id:'pe', flag:'🇵🇪', name:'마추픽추', country:'페루', lat:-13.16, lon:-72.54,
    lang:'es-ES', langName:'스페인어', voice:'Aoede',
    outfit:'알록달록 안데스 전통 판초 + 출로 모자', ceremony:'태양의 문에서 잉카 햇살 맞으며 소원 빌기',
    songName:'El Cóndor Pasa (철새는 날아가고)', missionLabel:'☀️ 고대 잉카 해시계 맞추기',
    npc:{
      name:'Mateo (마테오)', badge:'안데스',
      greet:'¡Qué emoción verte aquí en la cima de los Andes! Cuando la niebla se despeja al amanecer, esta música tradicional nos eriza la piel.',
      greetRd:'께 에모시온 베르떼 아끼 엔 라 시마 데 로스 안데스! 꾸안도 라 니에블라 세 데스뻬하 알 아마네세르, 에스타 무시까 노스 에리사 라 삐엘!',
      greetKo:'안데스 정상에서 당신을 만나니 정말 벅차요! 동틀 녘 안개가 걷힐 때 이 전통 선율이 흐르면 온몸에 전율이 돋는답니다.',
      words:[
        {w:'¡Qué emoción!',r:'께 에모시온',k:'얼마나 감격스러운지!'},
        {w:'despejarse',r:'데스뻬하르세',k:'(안개·구름이) 말끔히 걷히다'},
        {w:'erizar la piel',r:'에리사르 라 삐엘',k:'소름/전율이 돋게 하다'}
      ],
      carolAsk:'Esta joya musical es "El Cóndor Pasa", compuesta en 1913 por Daniel Alomía Robles. Representa el vuelo libre del cóndor sobre las montañas sagradas y el espíritu indomable del Perú.',
      carolRd:'에스타 호야 무시깔 에스 엘 꼰도르 빠사, 꼼뿌에스타 엔 밀 노베시엔또스 뜨레세! 레쁘레센따 엘 부엘로 리브레 델 꼰도르!',
      carolKo:'이 보석 같은 곡은 1913년에 작곡된 「철새는 날아가고」예요. 성스러운 산맥 위를 자유롭게 나는 콘도르와 페루의 꺾이지 않는 영혼을 상징하죠.',
      carolWords:[
        {w:'joya musical',r:'호야 무시깔',k:'보석 같은 명곡'},
        {w:'vuelo libre',r:'부엘로 리브레',k:'자유로운 비상'},
        {w:'espíritu indomable',r:'에스삐리뚜 인도마블레',k:'꺾이지 않는 불굴의 정신'}
      ],
      wishLine:'¡Que la energía del sol inca ilumine tu camino y te conceda valentía y alegría durante todo el 2027!',
      wishRd:'께 라 에네르히아 델 솔 잉까 일루미네 뚜 까미노 두란떼 또도 엘 도스 밀 베인띠시에떼!',
      wishKo:'잉카 태양의 기운이 당신의 앞길을 환히 비추고, 2027년 내내 용기와 기쁨을 선사하길 빌어요!',
      wishWords:[
        {w:'iluminar el camino',r:'일루미나르 엘 까미노',k:'앞길을 환히 비추다'},
        {w:'conceder',r:'꼰세데르',k:'(소원·축복을) 베풀어 주다'},
        {w:'valentía',r:'발렌띠아',k:'용기, 담대함'}
      ],
      q:'스페인어로 "2027년 새해가 희망과 행복으로 가득하길!"을 표현하면?',
      opts:[
        {nat:'¡Feliz Año Nuevo 2027! ¡Que este año esté lleno de esperanza y felicidad!',rd:'펠리스 아뇨 누에보 도스 밀 베인띠시에떼! 께 에스떼 아뇨 에스떼 예노 데 에스뻬란사!',ko:'2027 새해 복 많이 받으세요! 올해가 희망과 행복으로 가득하길!',ok:true,
         words:[{w:'estar lleno de',r:'에스따르 예노 데',k:'~로 가득 차 있다'},{w:'esperanza',r:'에스뻬란사',k:'희망, 기대'}]},
        {nat:'¿Dónde queda la estación de autobuses?',rd:'돈데 께다 라 에스따시온 데 아우또부세스?',ko:'버스 터미널이 어디에 있나요?'},
        {nat:'La cuenta, por favor, tengo prisa.',rd:'라 꾸엔따, 뽀르 파보르!',ko:'계산서 주세요, 제가 급해서요.'}
      ],
      bonus:[
        {nat:'Al mirar el amanecer desde Machu Picchu, uno siente que todo sueño es posible.',rd:'알 미라르 엘 아마네세르 데스데 마추삐추, 우노 시엔떼 께 또도 수에뇨 에스 뽀시블레.',ko:'마추픽추에서 일출을 바라보면 어떤 꿈이든 이룰 수 있을 것 같은 기분이 들어요.',
         words:[{w:'al + 동사원형',r:'알 + 동사',k:'~할 때, ~하자마자'},{w:'todo sueño es posible',r:'또도 수에뇨 에스 뽀시블레',k:'모든 꿈은 가능하다'}]}
      ]
    }
  },
  {
    id:'tw', flag:'🇹🇼', name:'아리산 운해', country:'대만', lat:23.51, lon:120.80,
    lang:'zh-TW', langName:'대만어', voice:'Leda',
    outfit:'화이트 크로셰 버킷햇 + 베이지 플리스 + 스카프', ceremony:'소원 적은 붉은 천등(天燈) 하늘로 날리기!',
    songName:'望春風 (망춘풍) 오르골', missionLabel:'🚩 산림열차 출발 신호 깃발 흔들기',
    npc:{
      name:'小明 (샤오밍)', badge:'아리산',
      greet:'哇，你也趕上阿里山第一道曙光了！看著翻湧的雲海，聽著這首溫柔的旋律，一整年的疲憊瞬間都煙消雲散了呢！',
      greetRd:'와, 니 예 간샹 아리산 디이따오 수광 러! 칸저 판융 더 윈하이, 이정니엔 더 피베이 순찌엔 도우 옌샤오윈산 러 너!',
      greetKo:'와, 당신도 아리산의 첫 새벽빛에 맞춰 오셨군요! 넘실대는 운해를 보며 이 부드러운 선율을 들으니 한 해의 피로가 순식간에 연기처럼 사라지네요!',
      words:[
        {w:'第一道曙光',r:'디이따오 수광',k:'새벽의 첫 번째 서광/햇살'},
        {w:'翻湧的雲海',r:'판융 더 윈하이',k:'파도처럼 넘실대는 구름 바다'},
        {w:'煙消雲散',r:'옌샤오윈산',k:'연기와 구름처럼 말끔히 사라지다'}
      ],
      carolAsk:'現在播放的是台灣1933年最具代表性的經典歌謠「望春風」。歌詞描寫著期待春天與幸福到來的悸動，所以台灣人總愛伴著它迎接嶄新的一年。',
      carolRd:'시엔짜이 보팡 더 스 타이완 이지우산산니엔 찡디엔 거야오 왕춘펑! 먀오시에 저 치다이 춘티엔 더 찌둥!',
      carolKo:'지금 흐르는 곡은 1933년 대만을 대표하는 명곡 「망춘풍」이에요. 봄과 행복이 오길 기다리는 설렘을 담고 있어서 대만 사람들은 이 노래와 함께 새해를 맞곤 하죠.',
      carolWords:[
        {w:'最具代表性',r:'쭈이쥐 따이뱌오싱',k:'가장 대표적인'},
        {w:'悸動',r:'찌둥',k:'가슴 두근거리는 설렘'},
        {w:'嶄新的一年',r:'잔신 더 이니엔',k:'완전히 새로운 한 해'}
      ],
      wishLine:'祝你在2027年無論遇到什麼挑戰，都能乘風破浪、心想事成，每天都充滿溫暖與驚喜！',
      wishRd:'주 니 짜이 얼링얼치니엔 우룬 위다오 선머 탸오잔, 도우 넝 청펑포랑, 신샹스청!',
      wishKo:'2027년에 어떤 도전을 만나더라도 바람과 파도를 헤치고 나아가 뜻하는 바를 모두 이루며, 매일 따뜻함과 놀라움으로 가득하길 빌어요!',
      wishWords:[
        {w:'無論…都…',r:'우룬…도우…',k:'~에 상관없이 모두'},
        {w:'乘風破浪',r:'청펑포랑',k:'거센 풍랑을 헤치고 힘차게 나아가다'},
        {w:'心想事成',r:'신샹스청',k:'마음먹은 대로 모든 일이 이루어지다'}
      ],
      q:'대만 번체자로 새해의 도약과 소원 성취를 멋지게 축복하는 말은?',
      opts:[
        {nat:'新年快樂！祝你2027年乘風破浪，萬事如意、願望成真！',rd:'신니엔 콰일러! 주 니 얼링얼치니엔 청펑포랑, 완스루이, 위엔왕청전!',ko:'새해 복 많이 받으세요! 2027년 힘차게 나아가 만사형통·소원성취하시길!',ok:true,
         words:[{w:'萬事如意',r:'완스루이',k:'모든 일이 뜻대로 잘 풀리다'},{w:'願望成真',r:'위엔왕청전',k:'소원이 현실이 되다'}]},
        {nat:'不好意思，我要微糖去冰，謝謝！',rd:'부하오이스, 워 야오 웨이탕 취빙!',ko:'실례지만 당도 30%에 얼음 빼주세요!(밀크티 주문이에요)'},
        {nat:'請問最近的捷運站怎麼走？',rd:'칭원 쭈이찐 더 지에윈잔 전머 저우?',ko:'가장 가까운 지하철역이 어디인가요?'}
      ],
      bonus:[
        {nat:'把心願寫在天燈上放飛夜空，感覺夢想離我們又更近了一步！',rd:'바 신위엔 시에 짜이 티엔덩 샹 팡페이 예콩, 간쥐에 멍샹 리 워먼 여우 겅찐 러 이부!',ko:'소원을 천등에 적어 하늘로 띄우면 꿈에 한 걸음 더 가까워진 기분이 들어요!',
         words:[{w:'把 A 放飛',r:'바 A 팡페이',k:'A를 하늘로 띄워 보내다'},{w:'更近了一步',r:'겅찐 러 이부',k:'한 걸음 더 가까워지다'}]}
      ]
    }
  },
  {
    id:'ch', flag:'🇨🇭', name:'융프라우 알프스', country:'스위스', lat:46.55, lon:7.98,
    lang:'de-DE', langName:'독일어', voice:'Orus',
    outfit:'눈꽃 노르딕 겨울 니트 + 빨간 방울 모자', ceremony:'핑크빛 설산 향해 메아리 외치고 촛불 켜기',
    songName:'Stille Nacht (고요한 밤) 차임벨', missionLabel:'🧀 알프스 치즈 퐁듀 젓기',
    npc:{
      name:'Hans (한스)', badge:'알프스',
      greet:'Willkommen auf dem Jungfraujoch! Wenn die erste Morgensonne die verschneiten Gipfel rosa färbt, raubt einem dieser Anblick einfach den Atem, oder?',
      greetRd:'빌코멘 아우프 뎀 융프라우요흐! 벤 디 에어스테 모르겐조네 디 페어슈나이텐 기펠 로자 페어프트, 라웁트 아이넴 디저 안블릭 덴 아템!',
      greetKo:'융프라우요흐에 오신 걸 환영해요! 첫 아침 해가 눈 덮인 봉우리를 분홍빛으로 물들일 때면 이 풍경에 숨이 멎을 것 같지 않나요?',
      words:[
        {w:'verschneite Gipfel',r:'페어슈나이테 기펠',k:'눈 덮인 산봉우리들'},
        {w:'den Atem rauben',r:'덴 아템 라우벤',k:'숨이 멎을 만큼 감탄하게 하다'},
        {w:'Anblick',r:'안블릭',k:'눈앞에 펼쳐진 광경'}
      ],
      carolAsk:'Lausch einmal dieser Glockenspiel-Melodie! Das ist "Stille Nacht", entstanden im Jahr 1818 tief in den Alpen. Sie erinnert uns daran, mitten im hektischen Alltag inneren Frieden zu bewahren.',
      carolRd:'라우쉬 아인말 디저 멜로디! 다스 이스트 슈틸레 나흐트, 엔트슈탄덴 임 야르 아흐첸훈더트아흐첸 인 덴 알펜!',
      carolKo:'이 차임벨 선율에 귀 기울여 보세요! 1818년 알프스 깊은 곳에서 탄생한 「고요한 밤 거룩한 밤」이에요. 분주한 일상 속에서도 내면의 평화를 지키라고 일깨워 주죠.',
      carolWords:[
        {w:'lauschen',r:'라우셴',k:'(아름다운 소리에) 귀를 기울이다'},
        {w:'hektischer Alltag',r:'헥티셔 알탁',k:'정신없이 분주한 일상'},
        {w:'inneren Frieden bewahren',r:'이네렌 프리덴 베바렌',k:'내면의 평화를 간직하다'}
      ],
      wishLine:'Ich wünsche dir von ganzem Herzen einen guten Rutsch ins Jahr 2027 voller Gesundheit, Zuversicht und strahlender Momente!',
      wishRd:'이히 뷘셰 디어 폰 간쳄 헤어첸 아이넨 구텐 루치 인스 야르 츠바이타우젠트지벤운트츠반치히!',
      wishKo:'건강과 확신, 빛나는 순간들로 가득한 2027년으로 기분 좋게 미끄러져 들어가길 진심으로 기원합니다!',
      wishWords:[
        {w:'von ganzem Herzen',r:'폰 간쳄 헤어첸',k:'진심으로, 온 마음을 다해'},
        {w:'einen guten Rutsch',r:'아이넨 구텐 루치',k:'새해로 잘 넘어가길(독일어 관용 새해인사)'},
        {w:'Zuversicht',r:'추페어지히트',k:'앞날에 대한 밝은 확신과 자신감'}
      ],
      q:'독일어권에서 연말·새해에 가장 자연스럽고 깊이 있는 축복 인사는?',
      opts:[
        {nat:'Frohes neues Jahr 2027! Mögen all deine Wünsche in Erfüllung gehen!',rd:'프로에스 노이에스 야르 츠바이타우젠트지벤운트츠반치히! 뫼겐 알 다이네 뷘셰 인 에어퓔룽 게엔!',ko:'2027 새해 복 많이 받으세요! 당신의 모든 소원이 꼭 이루어지길!',ok:true,
         words:[{w:'Mögen ~',r:'뫼겐',k:'부디 ~하기를 (기원법)'},{w:'in Erfüllung gehen',r:'인 에어퓔룽 게엔',k:'(소원·꿈이) 실현되다'}]},
        {nat:'Entschuldigung, ich habe meinen Zug verpasst.',rd:'엔슐디궁, 이히 하베 마이넨 축 페어파스트.',ko:'죄송하지만 기차를 놓쳤어요.'},
        {nat:'Das Wetter ist heute ziemlich neblig.',rd:'다스 베터 이스트 호이테 침리히 네블리히.',ko:'오늘 날씨가 꽤 안개가 꼈네요.'}
      ],
      bonus:[
        {nat:'Hier oben in den Alpen fühlt sich jeder neue Anfang klar und unendlich an.',rd:'히어 오벤 인 덴 알펜 퓔트 지히 예더 노이에 안팡 클라어 운트 운엔틀리히 안.',ko:'여기 알프스 정상에서는 모든 새 출발이 맑고 무한하게 느껴져요.',
         words:[{w:'sich anfühlen',r:'지히 안퓔렌',k:'~하게 느껴지다'},{w:'unendlich',r:'운엔틀리히',k:'끝없는, 무한한'}]}
      ]
    }
  },
  {
    id:'fr', flag:'🇫🇷', name:'파리 몽마르트르', country:'프랑스', lat:48.88, lon:2.34,
    lang:'fr-FR', langName:'프랑스어', voice:'Zephyr',
    outfit:'버건디 베레모 + 카멜 울 롱코트 + 머플러', ceremony:'성당 앞 봉헌초 켜고 감동 2027 소원 빌기',
    songName:'Les Anges dans nos campagnes (천사들의 노래가)', missionLabel:'✨ 에펠탑 반짝임 스위치 누르기',
    npc:{
      name:'Chloé (클로에)', badge:'파리',
      greet:'Bonjour et bienvenue à Montmartre ! Regarde comme la lumière rosée de l’aube enveloppe les toits de Paris—c’est tout simplement féerique, n’est-ce pas ?',
      greetRd:'봉주르 에 비앙브뉘 아 몽마르트르! 르갸르드 꼼 라 뤼미에르 로제 드 로브 앙블로프 레 뚜아 드 파리—세 뚜 생플르망 페에리크!',
      greetKo:'안녕하세요, 몽마르트르에 오신 걸 환영해요! 새벽의 장밋빛 햇살이 파리의 지붕들을 감싸는 걸 보세요—정말 동화처럼 환상적이지 않나요?',
      words:[
        {w:'l’aube',r:'로브',k:'여명, 동틀 녘'},
        {w:'envelopper',r:'앙블로뻬',k:'포근히 감싸다'},
        {w:'féerique',r:'페에리크',k:'요정 나라 같은, 환상적인'}
      ],
      carolAsk:'Tu reconnais cet air entraînant ? C’est "Les Anges dans nos campagnes", un célèbre chant de Noël français du XVIIIe siècle dont le refrain joyeux réchauffe aussitôt les cœurs en hiver.',
      carolRd:'튀 르꼬네 셋 에르 앙트레낭? 세 레 앙쥬 당 노 깡빠뉴, 앙 샹 드 노엘 프랑세 끼 레쇼프 레 꾀르!',
      carolKo:'이 경쾌한 선율 아시겠어요? 18세기 프랑스의 유명한 캐롤 「천사들의 노래가」예요. 기쁜 후렴구가 겨울날 사람들의 마음을 단번에 녹여 주죠.',
      carolWords:[
        {w:'air entraînant',r:'에르 앙트레낭',k:'흥겹고 경쾌한 가락'},
        {w:'refrain',r:'르프랭',k:'노래의 후렴구'},
        {w:'réchauffer les cœurs',r:'레쇼페 레 꾀르',k:'마음을 따뜻하게 데우다'}
      ],
      wishLine:'En cette nouvelle année 2027, je te souhaite de croquer la vie à pleines dents et de voir chacun de tes projets s’épanouir !',
      wishRd:'앙 세트 누벨 아네 되 밀 뱅트세트, 쥬 뜨 수에트 드 크로께 라 비 아 플렌 당!',
      wishKo:'2027년 새해에는 인생을 마음껏 만끽하고, 당신이 계획한 모든 일이 활짝 꽃피우기를 진심으로 바랄게요!',
      wishWords:[
        {w:'croquer la vie à pleines dents',r:'크로께 라 비 아 플렌 당',k:'인생을 온몸으로 만끽하다(관용구)'},
        {w:'s’épanouir',r:'세빠누이르',k:'꽃피우다, 활짝 피어나다'},
        {w:'chacun de tes projets',r:'샤켕 드 떼 프로제',k:'당신의 모든 계획 하나하나'}
      ],
      q:'프랑스어로 새해의 행복과 꿈의 실현을 우아하게 축복하는 인사는?',
      opts:[
        {nat:'Bonne et heureuse année 2027 ! Que tous tes rêves les plus chers se réalisent !',rd:'본 에 외뢰즈 아네 되 밀 뱅트세트! 께 뚜 떼 레브 레 플뤼 셰르 스 레알리즈!',ko:'행복한 2027 새해 되세요! 가장 소중한 꿈들이 모두 이루어지길!',ok:true,
         words:[{w:'les plus chers',r:'레 플뤼 셰르',k:'가장 소중한'},{w:'se réaliser',r:'스 레알리제',k:'(꿈·소원이) 실현되다'}]},
        {nat:'Je voudrais un croissant bien chaud, s’il vous plaît.',rd:'쥬 부드레 앙 크루아상 비앙 쇼.',ko:'따뜻한 크루아상 하나 주세요(빵집 주문이에요).'},
        {nat:'Quelle heure est-il maintenant ?',rd:'껠 외르 에틸 맹뜨낭?',ko:'지금 몇 시인가요?'}
      ],
      bonus:[
        {nat:'Quand la tour Eiffel scintille dans le ciel matinal, on a l’impression que Paris nous sourit.',rd:'깡 라 뚜르 에펠 생띠유 당 르 시엘 마띠날, 온 아 랭프레시옹 께 파리 누 수리.',ko:'아침 하늘 아래 에펠탑이 반짝일 때면 파리가 우리에게 미소 짓는 것 같아요.',
         words:[{w:'scintiller',r:'생띠예',k:'별처럼 반짝반짝 빛나다'},{w:'avoir l’impression que',r:'아부아르 랭프레시옹 께',k:'~라는 느낌/인상을 받다'}]}
      ]
    }
  },
  {
    id:'gr', flag:'🇬🇷', name:'산토리니 이아', country:'그리스', lat:36.46, lon:25.37,
    lang:'el-GR', langName:'그리스어', voice:'Fenrir',
    outfit:'하얀 리넨 원피스 + 파란 리본 밀짚모자', ceremony:'하얀 종탑의 종(Bell)을 댕~ 울리며 소원!',
    songName:'지중해 어쿠스틱 기타 선율', missionLabel:'🏊 에게해 절벽 다이빙 수영',
    npc:{
      name:'Nikos (니코스)', badge:'산토리니',
      greet:'Καλώς ήρθες στην Οία! Όταν ο ήλιος ανατέλλει πάνω από το γαλάζιο Αιγαίο, ολόκληρο το νησί μοιάζει με ζωντανό πίνακα ζωγραφικής!',
      greetRd:'칼로스 이르테스 스틴 이아! 오탄 오 일리오스 아나텔리 파노 아포 토 갈라지오 에게오, 미아지 메 존타노 피나카!',
      greetKo:'이아 마을에 오신 걸 환영해요! 푸른 에게해 위로 태양이 떠오를 때면 섬 전체가 살아 움직이는 한 폭의 그림 같아요!',
      words:[
        {w:'ανατέλλει',r:'아나텔리',k:'(해가) 떠오르다'},
        {w:'μοιάζει με',r:'미아지 메',k:'~와 닮았다, ~처럼 보이다'},
        {w:'ζωντανός πίνακας',r:'존타노스 피나카스',k:'살아 있는 명화(그림)'}
      ],
      carolAsk:'Αυτή η νησιώτικη μελωδία θυμίζει τα καλοκαιρινά κύματα και τα γιορτινά κάλαντα της Ελλάδας. Την παίζουμε με κιθάρα για να υποδεχτούμε τη νέα χρονιά με αισιοδοξία!',
      carolRd:'아프티 이 니시오티키 멜로디아 티미지 타 키마타 케 타 칼란타 티스 엘라다스! 이포데흐투메 티 네아 흐로니아 메 에시오독시아!',
      carolKo:'이 섬마을 선율은 그리스의 파도와 새해 축가(칼란다)를 떠올리게 해요. 낙관과 희망으로 새해를 맞이하려 기타로 연주하곤 하죠!',
      carolWords:[
        {w:'κάλαντα',r:'칼란다',k:'그리스 전통 크리스마스·새해 축가'},
        {w:'υποδέχομαι',r:'이포데호메',k:'(새해·손님을) 반갑게 맞이하다'},
        {w:'αισιοδοξία',r:'에시오독시아',k:'밝은 낙관주의, 희망찬 태도'}
      ],
      wishLine:'Εύχομαι το 2027 να σου χαρίσει υγεία, δημιουργικότητα και αμέτρητα ταξίδια γεμάτα φως!',
      wishRd:'에프호메 토 디오 힐리아데스 이코시 엡타 나 수 하리시 이기아 케 아메트리타 탁시디아 게마타 포스!',
      wishKo:'2027년이 당신에게 건강과 창의력, 그리고 빛으로 가득한 수많은 여행을 선물해 주길 기원해요!',
      wishWords:[
        {w:'χαρίζω',r:'하리조',k:'기꺼이 선물하다'},
        {w:'δημιουργικότητα',r:'디미우르기코티타',k:'창의력, 창조성'},
        {w:'γεμάτα φως',r:'게마타 포스',k:'빛으로 가득한'}
      ],
      q:'그리스어로 새해의 건강과 축복을 진심으로 비는 표현은?',
      opts:[
        {nat:'Καλή Χρονιά 2027! Υγεία, χαρά και κάθε ευτυχία στη ζωή σου!',rd:'칼리 흐로니아 디오 힐리아데스 이코시 엡타! 이기아, 하라 케 카테 에프티히아!',ko:'2027 새해 복 많이 받으세요! 당신의 삶에 건강과 기쁨, 모든 행복이 가득하길!',ok:true,
         words:[{w:'υγεία και χαρά',r:'이기아 케 하라',k:'건강과 기쁨'},{w:'ευτυχία',r:'에프티히아',k:'행복'}]},
        {nat:'Θα ήθελα έναν παγωμένο καφέ, παρακαλώ.',rd:'타 이텔라 에난 파고메노 카페, 파라칼로.',ko:'아이스커피 한 잔 부탁해요(카페 주문이에요).'},
        {nat:'Πού βρίσκεται το λιμάνι;',rd:'푸 브리스케테 토 리마니?',ko:'항구가 어디에 있나요?'}
      ],
      bonus:[
        {nat:'Το αεράκι της θάλασσας καθαρίζει το μυαλό και φέρνει νέες ιδέες.',rd:'토 아에라키 티스 탈라사스 카타리지 토 미알로 케 페르니 네에스 이데에스.',ko:'바닷바람이 머리를 맑게 비워 주고 새로운 영감을 데려다주네요.',
         words:[{w:'αεράκι',r:'아에라키',k:'산들바람'},{w:'καθαρίζει το μυαλό',r:'카타리지 토 미알로',k:'머리를 맑게 하다'}]}
      ]
    }
  },
  {
    id:'tr', flag:'🇹🇷', name:'카파도키아', country:'튀르키예', lat:38.64, lon:34.83,
    lang:'tr-TR', langName:'튀르키예어', voice:'Charon',
    outfit:'테라코타 보헤미안 숄 가디건 + 브라운 부츠', ceremony:'파란 악마의 눈 부적 걸고 열기구 새벽 소원!',
    songName:'Üsküdar’a Gider İken 전통 선율', missionLabel:'🔥 열기구 버너 점화하기',
    npc:{
      name:'Emre (엠레)', badge:'카파도키아',
      greet:'Kapadokya’nın büyülü şafağına hoş geldin! Gökyüzünde süzülen yüzlerce sıcak hava balonunu izlerken insan kendini bir masalın içinde gibi hissediyor.',
      greetRd:'카파도키아는 뷔윌뤼 샤파으느 호슈 겔딘! 괴크위쥔데 쉬쥘렌 발로누 이즐레르켄 비르 마살른 이친데 기비 히세디요르!',
      greetKo:'카파도키아의 마법 같은 새벽에 오신 걸 환영해요! 하늘을 수놓으며 떠다니는 수백 개의 열기구를 바라보고 있으면 마치 동화 속에 들어온 기분이 들죠.',
      words:[
        {w:'büyülü şafak',r:'뷔윌뤼 샤파크',k:'마법 같은 여명(새벽)'},
        {w:'gökyüzünde süzülmek',r:'괴크위쥔데 쉬쥘멕',k:'하늘을 유유히 떠다니다'},
        {w:'masalın içinde gibi',r:'마살른 이친데 기비',k:'마치 동화 속처럼'}
      ],
      carolAsk:'Duyduğun bu neşeli ezgi, yüzyıllardır sevilen meşhur Türk halk şarkısı "Üsküdar’a Gider İken"! Balkanlar’dan Anadolu’ya kadar herkesi bir araya getiren sıcacık bir dostluk melodisidir.',
      carolRd:'두이둔 부 네셸리 에즈기, 튀르크 할크 샤르크스 위스퀴다라 기데르 이켄! 헤르케시 비르 아라야 게티렌 도스틀룩 멜로디시디르!',
      carolKo:'지금 들리는 이 경쾌한 가락은 수 세기 동안 사랑받아 온 튀르키예의 명곡 「위스퀴다르 가는 길」이에요! 발칸에서 아나톨리아까지 모두를 하나로 이어주는 따뜻한 우정의 멜로디죠.',
      carolWords:[
        {w:'neşeli ezgi',r:'네셸리 에즈기',k:'흥겹고 밝은 선율'},
        {w:'bir araya getirmek',r:'비르 아라야 게티르멕',k:'하나로 모으다, 이어주다'},
        {w:'dostluk',r:'도스틀룩',k:'우정, 친선'}
      ],
      wishLine:'2027 yılında kalbinden geçen her güzel dileğin gerçeğe dönüşmesini ve yüzünden gülümsemenin hiç eksik olmamasını diliyorum!',
      wishRd:'이키 빈 이르미 예디 일른따 칼빈덴 게첸 헤르 귀젤 딜레인 게르체예 되뉘쉬메시니 딜리요룸!',
      wishKo:'2027년에는 마음속에 품은 모든 아름다운 소원이 현실로 피어나고, 얼굴에서 미소가 떠나지 않기를 진심으로 빌어요!',
      wishWords:[
        {w:'gerçeğe dönüşmek',r:'게르체예 되뉘쉬멕',k:'현실로 바뀌다, 이루어지다'},
        {w:'eksik olmamak',r:'엑식 올마막',k:'결코 빠지지 않다, 끊이지 않다'},
        {w:'diliyorum',r:'딜리요룸',k:'간절히 기원합니다'}
      ],
      q:'튀르키예어로 2027년 새해의 평화와 소원 성취를 멋지게 기원하는 말은?',
      opts:[
        {nat:'Mutlu yıllar 2027! Yeni yıl sana huzur, başarı ve bol şans getirsin!',rd:'무틀루 일라르 이키 빈 이르미 예디! 예니 일 사나 후주르, 바샤르 베 볼 샨스 게티르신!',ko:'2027 새해 복 많이 받으세요! 새해가 당신에게 평온과 성공, 큰 행운을 가져다주길!',ok:true,
         words:[{w:'huzur',r:'후주르',k:'마음의 평온, 안식'},{w:'başarı ve bol şans',r:'바샤르 베 볼 샨스',k:'성공과 넘치는 행운'}]},
        {nat:'İki bardak sıcak çay alabilir miyim?',rd:'이키 바르닥 스작 차이 알라빌리르 미임?',ko:'따뜻한 홍차 두 잔 받을 수 있을까요?'},
        {nat:'Havaalanına nasıl gidebilirim?',rd:'하바알라느나 나슬 기데빌리림?',ko:'공항에 어떻게 갈 수 있나요?'}
      ],
      bonus:[
        {nat:'Nazar boncuğu seni tüm olumsuzluklardan koruyup şans getirsin!',rd:'나자르 본주우 세니 튐 올룸수즐룩라르단 코루유프 샨스 게티르신!',ko:'파란 악마의 눈 부적이 모든 나쁜 기운으로부터 당신을 지켜주고 행운을 불러오길!',
         words:[{w:'olumsuzluk',r:'올룸수즐룩',k:'부정적인 일, 나쁜 기운'},{w:'korumak',r:'코루막',k:'지켜주다, 보호하다'}]}
      ]
    }
  },
  {
    id:'jp', flag:'🇯🇵', name:'후지산 오층탑', country:'일본', lat:35.50, lon:138.80,
    lang:'ja-JP', langName:'일본어', voice:'Autonoe',
    outfit:'꽃무늬 겨울 기모노 + 진남색 하오리 코트', ceremony:'박수 두 번(짝! 짝!) 치고 에마 소원패 걸기',
    songName:'さくら (사쿠라) 정월 고토 선율', missionLabel:'🎋 신사 오미쿠지 운세 뽑기',
    npc:{
      name:'結衣 (유이)', badge:'후지산',
      greet:'澄み切った冬の空気の中、雪化粧をした富士山と初日の出を拝めるなんて本当に贅沢ですね！境内に響く琴の音色も素敵でしょう？',
      greetRd:'스미킷타 후유노 쿠키노 나카, 유키게쇼오 시타 후지산토 하츠히노데오 오가메루난테 혼토니 제이타쿠데스네!',
      greetKo:'티 없이 맑은 겨울 공기 속에서 눈 단장을 한 후지산과 새해 첫 일출을 마주하다니 정말 호사스럽지 않나요! 경내에 울리는 고토 선율도 멋지죠?',
      words:[
        {w:'澄み切った',r:'스미킷타',k:'티 없이 맑게 갠'},
        {w:'雪化粧',r:'유키게쇼',k:'눈이 소복이 덮인 설경(눈 단장)'},
        {w:'初日の出',r:'하츠히노데',k:'새해 첫날 떠오르는 일출'}
      ],
      carolAsk:'今流れているのは、日本の伝統的な名曲「さくら」です。春を待ちわびる繊細な心が込められていて、お正月の凛とした朝の風景にぴったりなんです。',
      carolRd:'이마 나가레테이루노와 니혼노 덴토테키나 메이쿄쿠 사쿠라데스! 하루오 마치와비루 센사이나 코코로가 코메라레테이마스!',
      carolKo:'지금 흐르는 곡은 일본의 전통 명곡 「사쿠라」예요. 봄을 손꼽아 기다리는 섬세한 마음이 담겨 있어서, 정월 아침의 청아하고 늠름한 풍경과 꼭 어울린답니다.',
      carolWords:[
        {w:'待ちわびる',r:'마치와비루',k:'애타게 손꼽아 기다리다'},
        {w:'心が込められている',r:'코코로가 코메라레테이루',k:'마음이 깊이 담겨 있다'},
        {w:'凛とした',r:'린토 시타',k:'기품 있고 청아하게 맑은'}
      ],
      wishLine:'2027年があなたにとって大きく飛躍できる実り豊かな一年になりますように、心からお祈りしています！',
      wishRd:'니센니주나나넨가 아나타니 톳테 오키쿠 히야쿠데키루 미노리 유타카나 이치넨니 나리마스요니!',
      wishKo:'2027년이 당신에게 크게 도약하고 풍성한 결실을 거두는 한 해가 되기를 마음 깊이 기원합니다!',
      wishWords:[
        {w:'大きく飛躍する',r:'오키쿠 히야쿠스루',k:'크게 도약하다, 발돋움하다'},
        {w:'実り豊かな',r:'미노리 유타카나',k:'열매가 풍성한, 알찬 결실의'},
        {w:'心からお祈りする',r:'코코로카라 오이노리스루',k:'진심으로 기원하다'}
      ],
      q:'일본어로 새해의 도약과 행복을 격식 있고 따뜻하게 전하는 인사는?',
      opts:[
        {nat:'あけましておめでとうございます！2027年が笑顔あふれる素晴らしい一年になりますように！',rd:'아케마시테 오메데토 고자이마스! 니센니주나나넨가 에가오 아후레루 스바라시이 이치넨니 나리마스요니!',ko:'새해 복 많이 받으세요! 2027년이 웃음 가득한 멋진 한 해가 되길!',ok:true,
         words:[{w:'笑顔あふれる',r:'에가오 아후레루',k:'미소가 넘쳐흐르는'},{w:'〜になりますように',r:'~니 나리마스요니',k:'~가 되기를 기원합니다'}]},
        {nat:'お会計をお願いしてもよろしいでしょうか。',rd:'오카이케이오 오네가이시테모 요로시이데쇼카.',ko:'계산 부탁드려도 될까요?'},
        {nat:'駅までの道を教えていただけますか。',rd:'에키마데노 미치오 오시에테 이타다케마스카.',ko:'역까지 가는 길 좀 알려주시겠어요?'}
      ],
      bonus:[
        {nat:'絵馬に書いた願い事は、声に出して誓うと不思議と勇気が湧いてきますよ。',rd:'에마니 카이타 네가이고토와 코에니 다시테 치카우토 후시기토 유키가 와이테키마스요.',ko:'에마에 적은 소원은 소리 내어 다짐하면 신기하게도 용기가 솟아나요.',
         words:[{w:'声に出して誓う',r:'코에니 다시테 치카우',k:'소리 내어 다짐하다'},{w:'勇気が湧く',r:'유키가 와쿠',k:'용기가 솟아나다'}]}
      ]
    }
  },
  {
    id:'id', flag:'🇮🇩', name:'발리 천국의 문', country:'인도네시아', lat:-8.39, lon:115.63,
    lang:'id-ID', langName:'인도네시아어', voice:'Sulafat',
    outfit:'코랄 트로피컬 탑 + 전통 바틱 사롱 + 꽃핀', ceremony:'물 위에 꽃잎과 촛불(차낭 사리) 띄우기!',
    songName:'발리 전통 가믈란 명상 선율', missionLabel:'🪷 거울 연못 꽃잎 등불 띄우기 & 수영',
    npc:{
      name:'Agung (아궁)', badge:'발리',
      greet:'Selamat datang di Gerbang Surga Lempuyang! Saat matahari terbit tepat di tengah gapura dan memantul di kolam cermin, hati terasa begitu tenang dan penuh syukur.',
      greetRd:'슬라맛 다땅 디 게르방 수르가 렘뿌양! 사앗 마따하리 떼르빗 디 뜽아 가뿌라, 하띠 떼라사 떼낭 단 쁘누 슈꾸르!',
      greetKo:'렘푸양 천국의 문에 오신 걸 환영해요! 태양이 석문 한가운데로 떠올라 거울 연못에 비칠 때면 마음이 한없이 고요하고 감사함으로 채워지죠.',
      words:[
        {w:'matahari terbit',r:'마따하리 떼르빗',k:'해가 떠오르다, 일출'},
        {w:'memantul di kolam cermin',r:'므만뚤 디 꼴람 쩨르민',k:'거울 연못에 반사되어 비치다'},
        {w:'penuh syukur',r:'쁘누 슈꾸르',k:'감사함으로 가득 찬'}
      ],
      carolAsk:'Alunan lembut yang kamu dengar adalah Gamelan Bali, musik perkusi tradisional yang selalu mengiringi upacara doa untuk menjaga keharmonisan antara manusia dan alam.',
      carolRd:'알루난 름붓 양 까무 등아르 아달라 가믈란 발리, 문자가 끄하르모니산 안따라 마누시아 단 알람!',
      carolKo:'지금 들리는 부드러운 선율은 발리 전통 타악 앙상블 「가믈란」이에요. 인간과 자연의 조화를 기원하는 사원 의식에서 늘 함께 연주되는 평화의 음악이죠.',
      carolWords:[
        {w:'alunan lembut',r:'알루난 름붓',k:'부드럽게 흐르는 선율'},
        {w:'mengiringi upacara',r:'믕이링이 우빠짜라',k:'의식에 반주로 함께하다'},
        {w:'keharmonisan',r:'끄하르모니산',k:'조화, 화합'}
      ],
      wishLine:'Semoga di tahun 2027 setiap langkahmu dipenuhi kedamaian, keberanian baru, dan berkah yang melimpah!',
      wishRd:'스모가 디 따훈 두아 리부 두아 뿔루 뚜주 스띠압 랑까무 디쁘누히 끄다마이안 단 베르까 양 믈림빠!',
      wishKo:'2027년에는 당신의 모든 발걸음이 평온과 새로운 용기, 그리고 넘치는 축복으로 가득 채워지길 기원해요!',
      wishWords:[
        {w:'setiap langkah',r:'스띠압 랑까',k:'매 발걸음, 나아가는 길마다'},
        {w:'kedamaian',r:'끄다마이안',k:'깊은 평온과 평화'},
        {w:'berkah yang melimpah',r:'베르까 양 믈림빠',k:'넘치도록 풍성한 축복'}
      ],
      q:'인도네시아어로 2027년 새해의 희망과 평화를 따뜻하게 축복하는 인사는?',
      opts:[
        {nat:'Selamat Tahun Baru 2027! Semoga semua harapan indahmu menjadi kenyataan!',rd:'슬라맛 따훈 바루 두아 리부 두아 뿔루 뚜주! 스모가 스무아 하라판 인다무 믄자디 끄냐따안!',ko:'2027 새해 복 많이 받으세요! 당신의 아름다운 모든 소망이 현실이 되길!',ok:true,
         words:[{w:'harapan indah',r:'하라판 인다',k:'아름다운 소망'},{w:'menjadi kenyataan',r:'믄자디 끄냐따안',k:'현실이 되다, 이루어지다'}]},
        {nat:'Tolong jangan terlalu pedas, ya!',rd:'똘롱 장안 떼르랄루 쁘다스, 야!',ko:'너무 맵지 않게 해 주세요!(식당 주문이에요)'},
        {nat:'Berapa harga buah kelapa ini?',rd:'브라빠 하르가 부아 끌라빠 이니?',ko:'이 코코넛 얼마인가요?'}
      ],
      bonus:[
        {nat:'Menghanyutkan kelopak bunga di air jernih membantu kita melepaskan kekhawatiran lama.',rd:'믕하늇깐 끌로빡 붕아 디 아이르 제르니 믈르빠스깐 끄카와띠란 라마.',ko:'맑은 물 위에 꽃잎을 띄우다 보면 묵은 걱정을 자연스레 내려놓게 돼요.',
         words:[{w:'melepaskan',r:'믈르빠스깐',k:'(걱정·집착을) 놓아주다, 내려놓다'},{w:'kekhawatiran',r:'끄카와띠란',k:'근심, 걱정'}]}
      ]
    }
  }
];

function getSpot(id) { return WORLD_SPOTS.find(s => s.id === id) || WORLD_SPOTS[0]; }

// =================================================
// 2. 10개국 숫자 원어민 철자 100% 변환기 (2027, 1857, 1913, 1933, 1818 등 절대 영어로 안 읽힘!)
// =================================================
const EXACT_NUM_MAP = {
  'ko-KR': { 2027:'이천이십칠', 2026:'이천이십육', 1857:'천팔백오십칠', 1913:'천구백십삼', 1933:'천구백삼십삼', 1818:'천팔백십팔', 100:'백', 10:'십', 5:'오', 4:'사', 3:'삼', 2:'이', 1:'일' },
  'en-US': { 2027:'twenty twenty-seven', 2026:'twenty twenty-six', 1857:'eighteen fifty-seven', 1913:'nineteen thirteen', 1933:'nineteen thirty-three', 1818:'eighteen eighteen', 100:'one hundred', 10:'ten', 5:'five', 4:'four', 3:'three', 2:'two', 1:'one' },
  'es-ES': { 2027:'dos mil veintisiete', 2026:'dos mil veintiséis', 1857:'mil ochocientos cincuenta y siete', 1913:'mil novecientos trece', 1933:'mil novecientos treinta y tres', 1818:'mil ochocientos dieciocho', 100:'cien', 10:'diez', 5:'cinco', 4:'cuatro', 3:'tres', 2:'dos', 1:'uno' },
  'zh-TW': { 2027:'二零二七', 2026:'二零二六', 1857:'一八五七', 1913:'一九一三', 1933:'一九三三', 1818:'一八一八', 100:'一百', 10:'十', 5:'五', 4:'四', 3:'三', 2:'二', 1:'一' },
  'de-DE': { 2027:'zweitausendsiebenundzwanzig', 2026:'zweitausendsechsundzwanzig', 1857:'achtzehnhundertsiebenundfünfzig', 1913:'neunzehnhundertdreizehn', 1933:'neunzehnhundertdreiunddreißig', 1818:'achtzehnhundertachtzehn', 100:'einhundert', 10:'zehn', 5:'fünf', 4:'vier', 3:'drei', 2:'zwei', 1:'eins' },
  'fr-FR': { 2027:'deux mille vingt-sept', 2026:'deux mille vingt-six', 1857:'mille huit cent cinquante-sept', 1913:'mille neuf cent treize', 1933:'mille neuf cent trente-trois', 1818:'mille huit cent dix-huit', 100:'cent', 10:'dix', 5:'cinq', 4:'quatre', 3:'trois', 2:'deux', 1:'un' },
  'el-GR': { 2027:'δύο χιλιάδες είκοσι επτά', 2026:'δύο χιλιάδες είκοσι έξι', 1857:'χίλια οκτακόσια πενήντα επτά', 1913:'χίλια εννιακόσια δεκατρία', 1933:'χίλια εννιακόσια τριάντα τρία', 1818:'χίλια οκτακόσια δεκαοκτώ', 100:'εκατό', 10:'δέκα', 5:'πέντε', 4:'τέσσερα', 3:'τρία', 2:'δύο', 1:'ένα' },
  'tr-TR': { 2027:'iki bin yirmi yedi', 2026:'iki bin yirmi altı', 1857:'bin sekiz yüz elli yedi', 1913:'bin dokuz yüz on üç', 1933:'bin dokuz yüz otuz üç', 1818:'bin sekiz yüz on sekiz', 100:'yüz', 10:'on', 5:'beş', 4:'dört', 3:'üç', 2:'iki', 1:'bir' },
  'ja-JP': { 2027:'にせんにじゅうなな', 2026:'にせんにじゅうろく', 1857:'せんはっぴゃくごじゅうなな', 1913:'せんきゅうひゃくじゅうさん', 1933:'せんきゅうひゃくさんじゅうさん', 1818:'せんはっぴゃくじゅうはち', 100:'ひゃく', 10:'じゅう', 5:'ご', 4:'よん', 3:'さん', 2:'に', 1:'いち' },
  'id-ID': { 2027:'dua ribu dua puluh tujuh', 2026:'dua ribu dua puluh enam', 1857:'seribu delapan ratus lima puluh tujuh', 1913:'seribu sembilan ratus tiga belas', 1933:'seribu sembilan ratus tiga puluh tiga', 1818:'seribu delapan ratus delapan belas', 100:'seratus', 10:'sepuluh', 5:'lima', 4:'empat', 3:'tiga', 2:'dua', 1:'satu' }
};

function smallNumToNative(n, lang) {
  const m = EXACT_NUM_MAP[lang];
  if (m && m[n]) return m[n];
  const digits = {
    'ko-KR':['영','일','이','삼','사','오','육','칠','팔','구'],
    'en-US':['zero','one','two','three','four','five','six','seven','eight','nine'],
    'es-ES':['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'],
    'zh-TW':['零','一','二','三','四','五','六','七','八','九'],
    'de-DE':['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun'],
    'fr-FR':['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf'],
    'el-GR':['μηδέν','ένα','δύο','τρία','τέσσερα','πέντε','έξι','επτά','οκτώ','εννέα'],
    'tr-TR':['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],
    'ja-JP':['ぜろ','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'],
    'id-ID':['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan']
  }[lang];
  if (!digits) return String(n);
  return String(n).split('').map(d => digits[+d] || d).join(lang === 'zh-TW' || lang === 'ja-JP' || lang === 'ko-KR' ? '' : ' ');
}

function localizeNumbersForSpeech(text, langCode) {
  if (!text) return '';
  let out = text.replace(/XVIIIe/g, langCode === 'fr-FR' ? 'dix-huitième' : '18');
  out = out.replace(/\b(\d{1,4})\b/g, (all, numStr) => {
    const n = parseInt(numStr, 10);
    if (Number.isNaN(n)) return all;
    return smallNumToNative(n, langCode);
  });
  // CJK(한국어/중국어/일본어)는 단어 경계 없이 붙은 숫자도 변환 (예: 2027年, 2027년)
  out = out.replace(/(\d{1,4})/g, (all, numStr) => {
    const n = parseInt(numStr, 10);
    if (Number.isNaN(n)) return all;
    return smallNumToNative(n, langCode);
  });
  return out;
}

// =================================================
// 3. 🎵 동기 자동재생 음악 엔진 (화음 + 베이스 + 볼륨 3배 UP + 끊김 없는 루프!)
// =================================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null, masterGain = null, musicGain = null;
let musicOn = false, musicTimer = null, musicStep = 0;

// [멜로디Hz, 박자(초), 화음Hz(선택), 베이스Hz(선택)]
const MELODIES = {
  kr: { wave:'triangle', notes:[
    [392,0.48,294,196],[440,0.48,330,0],[392,0.28,294,0],[440,0.2,0,0],[523,0.48,392,262],[587,0.44,440,0],
    [659,0.62,494,220],[587,0.34,440,0],[523,0.48,392,196],[440,0.48,330,0],[392,0.85,294,147],
    [587,0.48,440,196],[659,0.48,494,0],[784,0.62,587,262],[659,0.34,494,0],[587,0.48,440,220],[523,0.48,392,0],[440,0.85,330,196]
  ]},
  us: { wave:'triangle', notes:[
    [659,0.24,523,262],[659,0.24,523,0],[659,0.48,523,196],[659,0.24,523,262],[659,0.24,523,0],[659,0.48,523,196],
    [659,0.24,523,262],[784,0.24,659,0],[523,0.34,392,196],[587,0.16,0,0],[659,0.72,523,262],
    [698,0.24,523,175],[698,0.24,523,0],[698,0.34,523,220],[698,0.16,0,0],[698,0.24,523,175],[659,0.24,523,262],
    [659,0.24,523,0],[659,0.24,523,196],[587,0.24,494,196],[587,0.24,494,0],[659,0.24,494,196],[587,0.46,440,147],[784,0.52,587,196]
  ]},
  pe: { wave:'sine', notes:[
    [330,0.26,262,165],[440,0.38,330,220],[494,0.22,0,0],[523,0.38,392,262],[587,0.22,0,0],[659,0.6,523,220],
    [784,0.38,659,196],[659,0.62,523,220],[587,0.38,494,196],[523,0.46,392,262],[440,0.78,330,220]
  ]},
  tw: { wave:'triangle', notes:[
    [392,0.38,330,196],[440,0.22,0,0],[523,0.48,392,262],[587,0.38,440,196],[659,0.48,523,262],
    [587,0.22,0,0],[523,0.48,392,220],[440,0.38,330,175],[392,0.56,294,196],[440,0.38,330,220],[523,0.72,392,262]
  ]},
  ch: { wave:'sine', notes:[
    [392,0.46,330,196],[440,0.2,0,0],[392,0.34,330,0],[330,0.74,262,131],[392,0.46,330,196],[440,0.2,0,0],[392,0.34,330,0],[330,0.74,262,131],
    [587,0.54,494,196],[587,0.28,0,0],[494,0.74,392,147],[523,0.54,392,262],[523,0.28,0,0],[392,0.8,330,196]
  ]},
  fr: { wave:'triangle', notes:[
    [587,0.32,440,196],[587,0.32,440,0],[587,0.32,440,196],[698,0.46,523,175],[659,0.22,0,0],[587,0.46,440,147],
    [587,0.32,440,196],[523,0.32,392,262],[587,0.32,440,196],[698,0.46,523,175],[587,0.68,440,147]
  ]},
  gr: { wave:'triangle', notes:[
    [440,0.3,330,220],[523,0.3,392,0],[587,0.3,440,147],[659,0.46,523,165],[587,0.3,440,196],[523,0.3,392,262],[494,0.46,392,196],[440,0.6,330,220]
  ]},
  tr: { wave:'triangle', notes:[
    [440,0.3,330,220],[494,0.3,392,0],[523,0.3,392,262],[587,0.46,440,196],[523,0.26,392,0],[494,0.26,0,0],[440,0.36,330,220],[415,0.36,330,165],[440,0.62,330,220]
  ]},
  jp: { wave:'sine', notes:[
    [440,0.46,330,220],[440,0.46,330,0],[494,0.74,349,175],[440,0.46,330,220],[440,0.46,330,0],[494,0.74,349,175],
    [440,0.34,330,220],[494,0.34,349,0],[523,0.34,392,262],[494,0.34,349,0],[440,0.34,330,220],[494,0.26,0,0],[440,0.26,0,0],[349,0.78,262,175]
  ]},
  id: { wave:'sine', notes:[
    [523,0.32,392,262],[659,0.32,523,0],[784,0.32,659,196],[988,0.46,784,262],[784,0.32,659,196],[659,0.32,523,220],[587,0.46,440,196],[523,0.66,392,262]
  ]}
};

function ensureAudio() {
  if (!actx) {
    actx = new AudioCtx();
    const comp = actx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 6;
    masterGain = actx.createGain(); masterGain.gain.value = 1.0;
    musicGain = actx.createGain(); musicGain.gain.value = 1.0;
    musicGain.connect(comp); comp.connect(masterGain); masterGain.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume();
}

function unlockAudio() {
  ensureAudio();
  // Safari iOS/macOS 오디오 컨텍스트 즉시 해제용 무음 펄스
  try {
    const buf = actx.createBuffer(1, 1, 22050);
    const src = actx.createBufferSource(); src.buffer = buf; src.connect(actx.destination); src.start(0);
  } catch (e) {}
  if ('speechSynthesis' in window) {
    try { const w = new SpeechSynthesisUtterance(''); w.volume = 0; speechSynthesis.speak(w); } catch (e) {}
  }
}

function duckMusic(speaking) {
  if (!musicGain || !actx) return;
  const now = actx.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setTargetAtTime(speaking ? 0.28 : 1.0, now, 0.12);
}

function playMusicVoice(freq, dur, wave, vol, dest) {
  if (!freq) return;
  const now = actx.currentTime;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = wave; o.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0009, now + dur + 0.55);
  o.connect(g); g.connect(dest); o.start(now); o.stop(now + dur + 0.6);
}

function playTone(freq, dur, wave = 'sine', vol = 0.2) {
  ensureAudio();
  playMusicVoice(freq, dur, wave, vol, masterGain);
  playMusicVoice(freq * 2, dur * 0.7, 'sine', vol * 0.22, masterGain);
}

function playSfx(type) {
  ensureAudio();
  if (type === 'select') playTone(587, 0.12, 'triangle', 0.18);
  else if (type === 'close') playTone(392, 0.1, 'sine', 0.14);
  else if (type === 'jump') playTone(440, 0.14, 'sine', 0.16);
  else if (type === 'wrong') playTone(210, 0.22, 'sawtooth', 0.14);
  else if (type === 'good') { [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'triangle', 0.2), i * 85)); }
  else if (type === 'bell') { playTone(523, 1.5, 'sine', 0.28); playTone(1046, 1.0, 'triangle', 0.12); }
  else if (type === 'fanfare') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.34, 'triangle', 0.22), i * 105)); }
}

function startCityMusic(spotId) {
  ensureAudio();
  stopCityMusic();
  musicOn = true; musicStep = 0;
  const btn = document.getElementById('music-btn');
  if (btn) { btn.classList.add('on'); btn.textContent = '🔊 음악 ON'; }
  const m = MELODIES[spotId] || MELODIES.us;

  const tick = () => {
    if (!musicOn) return;
    if (actx && actx.state === 'suspended') actx.resume();
    const [mel, d, harm, bass] = m.notes[musicStep % m.notes.length];
    // 볼륨 3배 UP + 오르골 배음 + 3도/5도 화음 + 따뜻한 베이스!
    playMusicVoice(mel, d, m.wave, 0.21, musicGain);
    playMusicVoice(mel * 2, d * 0.65, 'sine', 0.055, musicGain);
    if (harm) playMusicVoice(harm, d * 1.15, 'sine', 0.095, musicGain);
    if (bass) playMusicVoice(bass, d * 1.6, 'triangle', 0.13, musicGain);
    musicStep++;
    musicTimer = setTimeout(tick, Math.max(120, Math.round(d * 920)));
  };
  tick(); // 동기 즉시 첫 음 발사!
}

function stopCityMusic() {
  musicOn = false; clearTimeout(musicTimer);
  const btn = document.getElementById('music-btn');
  if (btn) { btn.classList.remove('on'); btn.textContent = '🎵 음악 OFF'; }
}
function toggleCityMusic() {
  unlockAudio();
  if (musicOn) stopCityMusic();
  else if (currentSpot) startCityMusic(currentSpot.id);
}

// =================================================
// 4. 🎙️ Gemini 실제 성우 TTS (gemini-2.5-flash-preview-tts) + 캐싱 + 브라우저 고음질 폴백
// =================================================
const SPEEDS = [{ m: 0.92, l: '🎵 보통' }, { m: 0.74, l: '🐢 느리게' }, { m: 1.08, l: '⚡ 빠르게' }];
let speedIdx = 0, speechSeq = 0, speechTimer = null, cachedVoices = [];
let currentAudioEl = null, geminiTtsBlockedUntil = 0;
const ttsCache = new Map();

if ('speechSynthesis' in window) {
  const lv = () => { cachedVoices = speechSynthesis.getVoices(); };
  lv(); speechSynthesis.onvoiceschanged = lv;
}

function toggleSpeed() {
  speedIdx = (speedIdx + 1) % SPEEDS.length;
  playSfx('select');
  document.getElementById('speed-btn').textContent = SPEEDS[speedIdx].l;
  showToast(`🔊 말하기 속도: ${SPEEDS[speedIdx].l}`);
}

function stopSpeech() {
  speechSeq++;
  clearTimeout(speechTimer);
  duckMusic(false);
  if (currentAudioEl) {
    try { currentAudioEl.pause(); currentAudioEl.currentTime = 0; } catch (e) {}
    currentAudioEl = null;
  }
  if ('speechSynthesis' in window) {
    try { speechSynthesis.cancel(); } catch (e) {}
  }
}

// Gemini TTS가 반환하는 Raw PCM(24kHz 16-bit mono)을 모든 브라우저용 WAV로 변환
function pcmBase64ToWavUrl(b64, sampleRate = 24000) {
  const bin = atob(b64), len = bin.length;
  const buf = new ArrayBuffer(44 + len), v = new DataView(buf);
  const ws = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + len, true); ws(8, 'WAVE');
  ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, len, true);
  const u8 = new Uint8Array(buf, 44);
  for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function pickBestBrowserVoice(langCode) {
  const vs = cachedVoices.length ? cachedVoices : speechSynthesis.getVoices();
  const lo = langCode.toLowerCase(), short = lo.slice(0, 2);
  const exact = vs.filter(x => x.lang.toLowerCase() === lo);
  const pool = exact.length ? exact : vs.filter(x => x.lang.toLowerCase().startsWith(short));
  return pool.find(x => /Google|Natural|Premium|Enhanced|Neural|Siri/i.test(x.name)) || pool[0] || null;
}

function updateTtsBadge(mode) {
  const b = document.getElementById('tts-badge');
  if (!b) return;
  b.textContent = mode === 'gemini' ? '🎙️ AI 성우' : '🔊 원어민 음성';
  b.classList.toggle('ai-on', mode === 'gemini');
}

async function fetchGeminiTtsUrl(key, spokenText, langCode, voiceName) {
  const cacheKey = `${langCode}|${voiceName}|${spokenText}`;
  if (ttsCache.has(cacheKey)) return ttsCache.get(cacheKey);
  if (Date.now() < geminiTtsBlockedUntil) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(key)}`;
  const prompt = `Read the following ${langCode} sentence naturally as an excited, warm local friend celebrating New Year 2027 sunrise. Speak ONLY the sentence itself with lively native intonation:\n${spokenText}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || 'Aoede' } } }
      }
    })
  });

  if (res.status === 429) {
    geminiTtsBlockedUntil = Date.now() + 90000;
    return null;
  }
  if (!res.ok) return null;

  const data = await res.json();
  const inline = data?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData;
  if (!inline || !inline.data) return null;

  let blobUrl;
  const mt = (inline.mimeType || '').toLowerCase();
  if (mt.includes('wav') || mt.includes('mpeg') || mt.includes('mp3') || mt.includes('ogg')) {
    const bin = atob(inline.data), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    blobUrl = URL.createObjectURL(new Blob([u8], { type: inline.mimeType }));
  } else {
    const rateMatch = mt.match(/rate=(\d+)/);
    blobUrl = pcmBase64ToWavUrl(inline.data, rateMatch ? parseInt(rateMatch[1], 10) : 24000);
  }
  ttsCache.set(cacheKey, blobUrl);
  return blobUrl;
}

function speakWithBrowser(spokenText, langCode, seq, fin) {
  updateTtsBadge('browser');
  if (!('speechSynthesis' in window) || !spokenText) {
    speechTimer = setTimeout(fin, 900);
    return;
  }
  const u = new SpeechSynthesisUtterance(spokenText);
  u.lang = langCode;
  u.rate = SPEEDS[speedIdx].m;
  const v = pickBestBrowserVoice(langCode);
  if (v) u.voice = v;
  window._utt = u;
  u.onend = () => setTimeout(fin, 220);
  u.onerror = () => setTimeout(fin, 260);
  speechTimer = setTimeout(fin, Math.max(3200, spokenText.length * 190 + 1800));
  try { speechSynthesis.speak(u); } catch (e) { fin(); }
}

function speakLang(text, langCode, onDone = null, voiceOverride = null) {
  stopSpeech();
  const seq = speechSeq;
  let done = false;
  const fin = () => {
    if (done || seq !== speechSeq) return;
    done = true; clearTimeout(speechTimer); duckMusic(false);
    if (onDone) onDone();
  };
  if (!text) { speechTimer = setTimeout(fin, 400); return; }

  const spoken = localizeNumbersForSpeech(text, langCode);
  const voiceName = voiceOverride || (currentSpot ? currentSpot.voice : 'Aoede');
  const key = getApiKey();
  duckMusic(true);

  if (key && Date.now() >= geminiTtsBlockedUntil) {
    fetchGeminiTtsUrl(key, spoken, langCode, voiceName)
      .then(blobUrl => {
        if (seq !== speechSeq) return;
        if (!blobUrl) { speakWithBrowser(spoken, langCode, seq, fin); return; }
        updateTtsBadge('gemini');
        const audio = new Audio(blobUrl);
        audio.playbackRate = SPEEDS[speedIdx].m;
        currentAudioEl = audio;
        audio.onended = () => setTimeout(fin, 220);
        audio.onerror = () => speakWithBrowser(spoken, langCode, seq, fin);
        speechTimer = setTimeout(fin, Math.max(5000, spoken.length * 220 + 2500));
        audio.play().catch(() => speakWithBrowser(spoken, langCode, seq, fin));
      })
      .catch(() => { if (seq === speechSeq) speakWithBrowser(spoken, langCode, seq, fin); });
  } else {
    speakWithBrowser(spoken, langCode, seq, fin);
  }
}

// =================================================
// 5. 상태 저장 · 프로필 · 타임캡슐 (대만 게임 API 키 그대로 공유!)
// =================================================
const SAVE_KEY = 'wish2027_v2', AI_KEY_STORE = 'taiwan_gemini_api_key';
const State = { nick: '제씨', wishMode: 'one', globalWish: '2027년엔 건강하고 행복한 여행이 가득하길!', score: 0, spots: {} };
WORLD_SPOTS.forEach(s => { State.spots[s.id] = { talked: false, mission: false, wished: false, wishText: '' }; });

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('wish2027_v1');
    if (raw) {
      const d = JSON.parse(raw);
      if (d.nick) State.nick = d.nick;
      if (d.wishMode) State.wishMode = d.wishMode;
      if (d.globalWish) State.globalWish = d.globalWish;
      if (typeof d.score === 'number') State.score = d.score;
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

let selectedSpotId = 'kr', currentSpot = null, inChat = false, showKo = true, aiMode = false, aiBusy = false;
let toastT = null;

function showToast(msg) {
  const el = document.getElementById('pop-toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3400);
}
function addScore(pts, label = '') {
  State.score += pts;
  const d = document.createElement('div'); d.className = 'score-pop'; d.textContent = `+${pts}점! ${label}`;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
  saveState(); updateHud();
}
function triggerFlash() {
  const fl = document.getElementById('flash-fx');
  fl.style.opacity = '0.9'; playSfx('good'); setTimeout(() => fl.style.opacity = '0', 180);
}

function refreshTitleUI() {
  document.getElementById('title-score').textContent = `⭐ ${State.score.toLocaleString()}점`;
  document.getElementById('title-ai-btn').textContent = getApiKey() ? '🤖 AI+성우 ON ✔' : '🤖 AI키';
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
  document.getElementById('cp-lang').textContent = s.langName + ' · B1~B2';
  document.getElementById('cp-outfit').textContent = `👗 의상: ${s.outfit}`;
  document.getElementById('cp-ceremony').textContent = `🕯️ 세레모니: ${s.ceremony}`;
  document.getElementById('cp-song').textContent = `🎵 자동 배경음악: ${s.songName}`;
  document.getElementById('cp-go-btn').textContent = p.wished ? `✨ 다시 여행하기 (${s.name})` : `✈️ ${s.name}으로 출발하기!`;
}

function selectSpotOnGlobe(id) {
  selectedSpotId = id; playSfx('select'); refreshTitleUI();
  if (typeof focusGlobeOn === 'function') focusGlobeOn(getSpot(id));
}

// ⭐ Safari 자동재생 차단 해결: 클릭 순간 동기적으로 오디오 즉시 실행!
function launchSelectedCity() {
  unlockAudio();
  saveProfile();
  currentSpot = getSpot(selectedSpotId);
  startCityMusic(currentSpot.id); // setTimeout 없이 즉시 동기 실행!
  playSfx('fanfare');
  document.getElementById('title-ui').classList.add('hidden');
  document.getElementById('hud').classList.add('active');
  if (typeof enterSpot3D === 'function') enterSpot3D(currentSpot);
  updateHud();
  showToast(`${currentSpot.flag} ${currentSpot.name} 도착! 🎵 ${currentSpot.songName} 재생 중!`);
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
  if (!p.talked) h.textContent = `🗣️ 현지인 ${currentSpot.npc.name} 만나 노래 유래 & 고급 회화!`;
  else if (!p.mission) h.textContent = `${currentSpot.missionLabel} 미션 완료하기 (+100점)`;
  else if (!p.wished) h.textContent = `🌅 일출 전망대에서 2027 소원 세레모니 하기!`;
  else h.textContent = `✨ ${currentSpot.name} 2027 소원 완료! 다른 나라도 둘러보세요!`;
}

// =================================================
// 6. 💬 고급 회화 대화창 + 뒤집기 단어·숙어 칩 + AI 새 문장 만들기
// =================================================
function toggleKo() {
  showKo = !showKo;
  document.getElementById('chat-window').classList.toggle('hide-ko', !showKo);
  document.getElementById('ko-toggle').textContent = showKo ? '자막 ON' : '자막 OFF';
}

function openChatWithLocal() {
  if (!currentSpot) return;
  unlockAudio();
  inChat = true; aiMode = false; playSfx('select');
  document.getElementById('chat-title').textContent = `${currentSpot.flag} ${currentSpot.npc.name} (${currentSpot.langName})`;
  document.getElementById('chat-log').innerHTML = '';
  document.getElementById('chat-choices').innerHTML = '';
  document.getElementById('chat-choices').style.display = 'flex';
  document.getElementById('ai-bar').classList.remove('active');
  document.getElementById('ai-toggle').classList.remove('active');
  document.getElementById('chat-window').classList.add('open');
  document.getElementById('action-btn').classList.remove('visible');
  updateTtsBadge(getApiKey() ? 'gemini' : 'browser');
  if (typeof setMobileChatCam === 'function') setMobileChatCam(true);
  runLocalNode('start');
}

function closeChat() {
  if (!inChat) return;
  inChat = false; aiMode = false; stopSpeech(); playSfx('close');
  document.getElementById('chat-window').classList.remove('open');
  if (typeof setMobileChatCam === 'function') setMobileChatCam(false);
  updateHud();
}

function createVocabChipsBar(words, langCode, contextSentence) {
  const bar = document.createElement('div');
  bar.className = 'vocab-bar';
  (words || []).forEach(item => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'v-chip';
    chip.innerHTML = `<span class="vc-front">🃏 ${item.w}</span><span class="vc-back"><b>${item.r}</b> · ${item.k}</span>`;
    chip.title = '터치해서 뜻 뒤집기 & 발음 듣기';
    chip.addEventListener('click', () => {
      const flipped = chip.classList.toggle('flipped');
      playSfx('select');
      if (flipped) speakLang(item.w, langCode);
    });
    bar.appendChild(chip);
  });

  // ✨ AI 새 문장 만들기 버튼
  if (currentSpot) {
    const genBtn = document.createElement('button');
    genBtn.type = 'button';
    genBtn.className = 'v-chip ai-gen';
    genBtn.textContent = '✨ AI 새 문장';
    genBtn.addEventListener('click', () => generateNewExampleSentence(genBtn, words, contextSentence));
    bar.appendChild(genBtn);
  }
  return bar;
}

function addChatBubble(who, sender, nat, rd, ko, langCode, onDone = null, speak = true, words = []) {
  const log = document.getElementById('chat-log');
  const wrap = document.createElement('div');
  wrap.className = `b-wrap ${who}`;

  const whoEl = document.createElement('div');
  whoEl.className = 'b-who'; whoEl.textContent = sender;
  wrap.appendChild(whoEl);

  const bub = document.createElement('div');
  bub.className = 'bubble';

  const top = document.createElement('div'); top.className = 'b-top';
  const natEl = document.createElement('div'); natEl.className = 'b-nat'; natEl.textContent = nat;
  top.appendChild(natEl);

  if (speak) {
    const tools = document.createElement('div'); tools.className = 'b-tools';
    const playBtn = document.createElement('button');
    playBtn.type = 'button'; playBtn.className = 'b-play'; playBtn.textContent = '🔊';
    playBtn.addEventListener('click', () => speakLang(nat, langCode));
    tools.appendChild(playBtn); top.appendChild(tools);
  }
  bub.appendChild(top);

  const sub = document.createElement('div'); sub.className = 'b-sub';
  sub.innerHTML = `<div class="b-read"><span class="lbl-tag lbl-read">발음</span>${rd}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ko}</div>`;
  bub.appendChild(sub);

  if (words && words.length) {
    bub.appendChild(createVocabChipsBar(words, langCode, nat));
  }

  wrap.appendChild(bub);
  log.appendChild(wrap);
  log.scrollTop = log.scrollHeight;

  if (speak) speakLang(nat, langCode, onDone);
  else if (onDone) onDone();
}

function showChoices(list, langCode) {
  const box = document.getElementById('chat-choices'); box.innerHTML = '';
  if (!list || !list.length) {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="r-nat">✨ 명소 탐험 & 2027 소원 빌러 가기!</span><span class="r-ko">대화 마치고 계속 탐험하기 (언제든 🤖 AI 자유대화 가능)</span>`;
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
      }, ch.speak !== false, ch.words || []);
    };
    box.appendChild(b);
  });
}

function runLocalNode(node) {
  const s = currentSpot, n = s.npc, p = State.spots[s.id];
  document.getElementById('chat-choices').innerHTML = `<div style="font-size:11px;color:#cbd5e1;">🎙️ ${n.name}이(가) 생생하게 말하는 중...</div>`;
  if (node === 'start') {
    addChatBubble('npc', n.name, n.greet, n.greetRd, n.greetKo, s.lang, () => {
      if (!inChat) return;
      showChoices([{ nat: '🎵 네! 지금 흐르는 이 노래 유래가 궁금해요!', rd: '노래 이야기 듣기', ko: `${s.songName}의 유래와 감성 소개 듣기`, speak: false, next: 'carol' }], s.lang);
    }, true, n.words);
  } else if (node === 'carol') {
    addChatBubble('npc', n.name, n.carolAsk, n.carolRd, n.carolKo, s.lang, () => {
      if (!inChat) return;
      showChoices([{ nat: '✨ 정말 깊은 뜻이네요! 새해 고급 표현 배워볼래요!', rd: 'B1~B2 실전 회화 퀴즈', ko: '현지어 새해 덕담 퀴즈 도전 (+100점)', speak: false, next: 'wish_quiz' }], s.lang);
    }, true, n.carolWords);
  } else if (node === 'wish_quiz') {
    addChatBubble('npc', n.name, n.wishLine, n.wishRd, `${n.wishKo} — [퀴즈: ${n.q}]`, s.lang, () => {
      if (!inChat) return;
      showChoices(n.opts.map(o => ({
        nat: o.nat, rd: o.rd, ko: o.ko, wrong: !o.ok, words: o.words || [],
        action: () => { if (o.ok && !p.talked) { p.talked = true; addScore(100, `${s.langName} 고급 회화!`); playSfx('good'); } },
        next: o.ok ? 'done' : 'retry'
      })), s.lang);
    }, true, n.wishWords);
  } else if (node === 'retry') {
    const o = n.opts[0];
    addChatBubble('npc', n.name, o.nat, o.rd, `아깝네요! 가장 자연스러운 표현은 "${o.ko}"예요. 함께 따라 말해볼까요?`, s.lang, () => {
      if (!inChat) return;
      showChoices([{
        nat: o.nat, rd: o.rd, ko: o.ko, words: o.words || [],
        action: () => { if (!p.talked) { p.talked = true; addScore(70, `${s.langName} 마스터!`); playSfx('good'); } },
        next: 'done'
      }], s.lang);
    }, true, o.words || []);
  } else if (node === 'done') {
    const b = (n.bonus && n.bonus[0]) || { nat: n.wishLine, rd: n.wishRd, ko: n.wishKo, words: n.wishWords };
    addChatBubble('npc', n.name, b.nat, b.rd, `완벽해요! (${b.ko}) 이제 미션과 2027 소원 세레모니도 즐겨보세요!`, s.lang, () => {
      if (inChat) showChoices([], s.lang);
    }, true, b.words || []);
  }
}

// ✨ 단어 칩 옆 [✨ AI 새 문장] 버튼: 해당 핵심 어휘를 활용한 B1~B2 실전 예문 생성!
async function generateNewExampleSentence(btn, words, contextSentence) {
  if (!currentSpot || aiBusy) return;
  const s = currentSpot, key = getApiKey();
  const focusWords = (words || []).map(x => x.w).join(', ');
  if (!key) {
    // 키 없을 때도 보너스 고급 예문 제공 + 키 안내
    const b = (s.npc.bonus && s.npc.bonus[0]) || { nat: s.npc.wishLine, rd: s.npc.wishRd, ko: s.npc.wishKo, words: s.npc.wishWords };
    addChatBubble('npc', `${s.npc.name} ✨ 예문`, b.nat, b.rd, `${b.ko} (🤖 AI키를 등록하면 매번 완전히 새로운 문장을 만들어 드려요!)`, s.lang, null, true, b.words);
    return;
  }
  aiBusy = true; const prevTxt = btn.textContent; btn.textContent = '⏳ 생성중...';
  try {
    const prompt = `당신은 ${s.langName} 고급(고3/CEFR B1~B2) 회화 교사입니다.
핵심 어휘(${focusWords || contextSentence}) 중 1~2개를 자연스럽게 활용해 2027년 새해·여행·꿈을 주제로 한 완전히 새로운 실전 고급 회화 1문장을 ${s.langName}로 만드세요.
JSON만 출력:
{"nat":"${s.langName} 1문장","rd":"자연스러운 한국어 발음 표기","ko":"자연스러운 한국어 해석","words":[{"w":"핵심단어1","r":"발음","k":"뜻"},{"w":"핵심단어2","r":"발음","k":"뜻"}]}`;
    const r = await callGemini(key, prompt);
    addChatBubble('npc', `${s.npc.name} ✨ AI 새 문장`, r.nat, r.rd, r.ko, s.lang, null, true, r.words || []);
    addScore(20, '새 문장 학습!');
  } catch (e) {
    showToast(`⚠️ ${e.message}`);
  } finally {
    aiBusy = false; btn.textContent = prevTxt;
  }
}

// =================================================
// 7. 🤖 무료 Gemini AI 자유대화 + 날씨/불꽃놀이 제어
// =================================================
function getApiKey() { try { return localStorage.getItem(AI_KEY_STORE) || ''; } catch (e) { return ''; } }
function openAiModal() { playSfx('select'); document.getElementById('ai-key-input').value = getApiKey(); document.getElementById('ai-modal').classList.add('open'); }
function closeAiModal() { playSfx('close'); document.getElementById('ai-modal').classList.remove('open'); }
function saveAiKey() {
  const k = (document.getElementById('ai-key-input').value || '').trim();
  if (!k) return;
  try { localStorage.setItem(AI_KEY_STORE, k); } catch (e) {}
  geminiTtsBlockedUntil = 0;
  playSfx('good'); closeAiModal(); refreshTitleUI();
  updateTtsBadge('gemini');
  showToast('🤖 Gemini AI + 실제 성우 TTS 연결 완료! (브라우저 안전 저장)');
}
function clearAiKey() {
  try { localStorage.removeItem(AI_KEY_STORE); } catch (e) {}
  document.getElementById('ai-key-input').value = '';
  refreshTitleUI(); updateTtsBadge('browser');
  showToast('🗑️ API 키 삭제됨 (브라우저 음성으로 전환)');
}

function toggleAiMode() {
  if (!inChat) return;
  if (!aiMode && !getApiKey()) { openAiModal(); return; }
  aiMode = !aiMode; playSfx('select');
  document.getElementById('ai-toggle').classList.toggle('active', aiMode);
  document.getElementById('chat-choices').style.display = aiMode ? 'none' : 'flex';
  document.getElementById('ai-bar').classList.toggle('active', aiMode);
  if (aiMode) {
    renderAiChips(['2027년 소원이 뭐예요?', '이 노래 유래 더 들려줘!', '하늘에 불꽃놀이 터뜨려줘!', '눈 내리게 해줘! ❄️']);
    document.getElementById('ai-input').focus();
  }
}
function renderAiChips(arr) {
  const w = document.getElementById('ai-chips'); w.innerHTML = '';
  arr.forEach(t => {
    const b = document.createElement('button'); b.className = 'ai-chip'; b.textContent = t;
    b.onclick = () => sendAiChat(t); w.appendChild(b);
  });
}

let cachedModel = null;
async function callGemini(key, prompt) {
  const models = cachedModel ? [cachedModel] : ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  for (const m of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
      })
    });
    if (res.ok) {
      cachedModel = m;
      const d = await res.json();
      const raw = d?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cl = raw.replace(/```json|```/gi, '').trim();
      const mt = cl.match(/\{[\s\S]*\}/);
      return JSON.parse(mt ? mt[0] : cl);
    }
  }
  throw new Error('AI 응답 실패 (API 키와 한도를 확인해 주세요)');
}

async function sendAiChat(preset = null) {
  if (aiBusy || !inChat || !currentSpot) return;
  const key = getApiKey(); if (!key) { openAiModal(); return; }
  const inp = document.getElementById('ai-input'), txt = (preset || inp.value || '').trim();
  if (!txt) return;
  inp.value = ''; aiBusy = true;
  addChatBubble('me', State.nick, txt, '내 자유 질문', '현지인이 고급 모국어로 답장해요!', 'ko-KR', null, false);

  const s = currentSpot;
  const prompt = `당신은 ${s.country} ${s.name}의 현지인 ${s.npc.name}입니다. 지금 배경음악으로 ${s.songName}이(가) 흐르고 있습니다.
여행자 "${State.nick}"의 말("${txt}")에 반드시 ${s.langName} 고3(B1~B2) 수준의 생생하고 풍부한 관용 표현으로 1~2문장 답하세요.
날씨/연출 요청이 있으면 fx에 fireworks(불꽃놀이), snow(눈 내리기), clear(맑게 개기), 아니면 none을 넣으세요.
JSON만 출력:
{"nat":"${s.langName} 1~2문장","rd":"전체 한국어 발음","ko":"자연스러운 한국어 뜻","words":[{"w":"핵심단어1","r":"발음","k":"뜻"},{"w":"핵심단어2","r":"발음","k":"뜻"}],"fx":"fireworks|snow|clear|none"}`;

  try {
    const r = await callGemini(key, prompt);
    addChatBubble('npc', `${s.npc.name} 🤖`, r.nat, r.rd, r.ko, s.lang, null, true, r.words || []);
    addScore(25, `${s.langName} AI 회화!`);
    if (r.fx === 'fireworks' && typeof spawnSkyFireworks === 'function') { spawnSkyFireworks(); showToast('🎆 현지인이 하늘에 새해 불꽃놀이를 띄웠어요!'); }
    else if ((r.fx === 'snow' || r.fx === 'clear') && typeof setSpotWeather === 'function') { setSpotWeather(r.fx); }
  } catch (e) {
    showToast(`⚠️ ${e.message}`);
  } finally {
    aiBusy = false;
  }
}

// =================================================
// 8. 2027 소원 세레모니 & 타임캡슐
// =================================================
function openWishModal() {
  if (!currentSpot) return;
  const s = currentSpot, p = State.spots[s.id];
  document.getElementById('wm-title').textContent = `${s.flag} ${s.name} · 2027년 소원 세레모니`;
  document.getElementById('wm-desc').innerHTML = `멋진 일출 명소에 도착했어요!<br><b>세레모니:</b> ${s.ceremony}`;
  document.getElementById('wm-input').value = p.wishText || (State.wishMode === 'one' ? State.globalWish : '');
  document.getElementById('wish-modal').classList.add('open');
}
function closeWishModal() { document.getElementById('wish-modal').classList.remove('open'); }
function confirmWishCeremony() {
  if (!currentSpot) return;
  const txt = (document.getElementById('wm-input').value || '').trim() || State.globalWish;
  const s = currentSpot, p = State.spots[s.id], isNew = !p.wished;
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
    return `<div class="wish-item" style="border-color:${p.wished?'#4ade80':'#6b5944'};"><b>${s.flag} ${s.name} (${s.langName})</b> — ${p.wished ? '✨ 소원 완료' : '미방문'}<br><span style="color:#ffe082;">"${p.wishText || '아직 소원을 빌지 않았어요'}"</span><br><span style="font-size:10.5px;color:#bfe8f7;">고급 새해 인사: ${s.npc.opts[0].nat} (${s.npc.opts[0].rd})</span></div>`;
  }).join('');
  document.getElementById('capsule-modal').classList.add('open');
}
function closeCapsuleModal() { playSfx('close'); document.getElementById('capsule-modal').classList.remove('open'); }
function copyWishReport() {
  const cnt = WORLD_SPOTS.filter(s => State.spots[s.id].wished).length;
  const txt = `🌅 [2027 세계 10대 일출 소원 투어 v2] ${State.nick}의 타임캡슐\n✨ 완료 명소: ${cnt}/10 | 🏆 총점: ${State.score.toLocaleString()}점\n🕯️ 대표 소원: "${State.globalWish}"\n👉 ${location.href}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { playSfx('good'); showToast('📋 카톡 성적표 복사 완료!'); });
  else prompt('복사해서 친구들에게 공유해 보세요!', txt);
}

window.addEventListener('DOMContentLoaded', loadState);
