export type BlogTone = "blue" | "green" | "mono";
export type BlogCategory = "dev" | "daily";

export type BlogCodeBlockContent = {
  type: "code";
  code: string;
  language?: string;
  caption?: string;
};

export type BlogImageContent = {
  type: "image";
  src: string;
  alt: string;
  caption?: string;
};

export type BlogLinkContent = {
  type: "link";
  href: string;
  label: string;
};

export type BlogContentBlock =
  | string
  | BlogCodeBlockContent
  | BlogImageContent
  | BlogLinkContent;

export type BlogPost = {
  slug: string;
  number: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  category: BlogCategory;
  tone: BlogTone;
  mark: string;
  readTime: string;
  lead: string;
  sections: {
    heading: string;
    body: BlogContentBlock[];
  }[];
};

export function isBlogCodeBlock(
  block: BlogContentBlock
): block is BlogCodeBlockContent {
  return typeof block === "object" && block.type === "code";
}

export function isBlogImageBlock(
  block: BlogContentBlock
): block is BlogImageContent {
  return typeof block === "object" && block.type === "image";
}

export function isBlogLinkBlock(
  block: BlogContentBlock
): block is BlogLinkContent {
  return typeof block === "object" && block.type === "link";
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "top-left-vs-transform-frame-cost",
    number: "18",
    title: "top/left 애니메이션과 transform, 한 프레임 비용을 직접 재 봤습니다",
    excerpt: "카드를 top/left로 움직이면 CPU 6배 감속에 카드 300장 조건에서 한 프레임 메인 스레드 작업이 19.5ms까지 늘었고, 81프레임 중 66프레임이 16.7ms를 넘겼습니다. CPU 6배 감속에 카드 100장을 transform으로 움직였을 때는 애니메이션 도중 메인 스레드의 Style·Layout·Paint 시간이 0ms였습니다.",
    date: "2026.11.19.",
    tags: [
      "CSS",
      "Performance",
      "Animation"
    ],
    category: "dev",
    tone: "blue",
    mark: "TF",
    readTime: "8 min read",
    lead: "웹 애니메이션 세미나를 준비하면서 \"움직일 거면 transform과 opacity만 움직여라\"라는 말을 숫자로 보여 주고 싶었습니다. 그래서 카드를 top/left로 움직이는 코드와 transform으로 움직이는 코드를 Chrome Performance 패널로 재서, 한 프레임에 메인 스레드가 얼마나 일하는지 비교했습니다.",
    sections: [
      {
        heading: "질문, 같은 움직임인데 비용이 다를까",
        body: [
          "화면은 보통 1초에 60번 새로 그려집니다. 1000ms를 60으로 나누면 한 장에 쓸 수 있는 시간은 약 16.7ms입니다. 이 안에 다음 장을 못 그리면 그 장은 빠지고 사용자는 그걸 끊김으로 느낍니다. 브라우저도 스타일 계산, 배치, 칠하기, 합성에 시간을 써야 하니 우리 코드 몫은 대략 10ms 정도로 잡는 게 보통입니다. 120Hz 화면이면 한 장에 8.3ms라 마감이 절반으로 줄어듭니다. 120Hz 기기라도 저전력 모드나 브라우저에 따라 60으로 묶이기도 하지만, 8.3ms 마감을 염두에 두는 편이 안전합니다.",
          "궁금했던 건 이 마감 안에서 top/left 애니메이션과 transform 애니메이션이 실제로 얼마나 차이 나느냐였습니다. 브라우저가 한 장을 그리는 과정은 JavaScript, Style, Layout, Paint, Composite 다섯 단계입니다. 어떤 속성을 바꾸느냐에 따라 다시 도는 단계가 달라진다는 건 알려진 이야기입니다. top이나 width를 바꾸면 Layout부터 다시 돌고 transform과 opacity는 Composite만 다시 합니다. 다만 그 차이가 데스크톱과 휴대폰에서 각각 몇 ms인지는 재 보기 전까지 몰랐습니다."
        ]
      },
      {
        heading: "측정 방법",
        body: [
          "대상은 세미나 슬라이드에 예시로 넣은 카드 필터 화면입니다. 카드를 position: absolute로 두고 top, left, width, height에 0.4초 transition을 걸었습니다. 검색어가 바뀌면 남은 카드의 좌표를 계산해 style.left와 style.top에 넣기만 하고 움직임은 CSS가 처리합니다. 비교군은 같은 움직임을 transform으로 바꾼 버전입니다.",
          {
            type: "code",
            language: "css",
            caption: "두 방식의 차이. 세미나 슬라이드의 비교 예시를 핵심만 줄인 코드로, 측정에 쓴 코드 그대로는 아닙니다.",
            code: "/* top/left: 매 프레임 Layout부터 다시 돈다 */\n.card { left: 0; }\n.card.moved { left: 300px; }\n\n/* transform: Composite만 다시 한다 */\n.card { transform: translateX(0); }\n.card.moved { transform: translateX(300px); }"
          },
          "측정할 때는 transition을 2초로 늘려 카드를 움직이면서 Chrome Performance 패널로 녹화했습니다. 메인 스레드의 Style, Layout, Paint 시간을 프레임별로 더해 한 프레임당 작업 시간을 구했습니다. 장비는 M4 MacBook Air와 Chrome입니다. 카드는 100장과 300장, CPU는 기본 속도와 6배 감속으로 나눴습니다.",
          "이 글의 휴대폰 수치는 실제 기기에서 잰 값이 아닙니다. 노트북에서 DevTools로 CPU를 6배 느리게 해서 휴대폰을 흉내 낸 값입니다. CPU 감속은 근사치일 뿐이라 휴대폰의 GPU 성능이나 발열은 반영되지 않습니다. 절대값보다는 조건 사이의 경향을 보는 용도로 읽어 주세요."
        ]
      },
      {
        heading: "결과 수치",
        body: [
          {
            type: "code",
            language: "text",
            caption: "카드를 2초 transition으로 움직였을 때 한 프레임당 메인 스레드 작업 시간 (M4 MacBook Air, Chrome)",
            code: "조건                                   한 프레임 작업   결과\n데스크톱    · top/left  · 카드 100장    1.0ms            여유\nCPU 6배 감속 · top/left  · 카드 100장    6.2ms (Paint 3.2ms)  60Hz 통과, 120Hz 마감 8.3ms에 아슬아슬\nCPU 6배 감속 · top/left  · 카드 300장   19.5ms            81프레임 중 66프레임이 16.7ms 초과\nCPU 6배 감속 · transform · 카드 100장    0ms              애니메이션 도중 메인 스레드 작업 없음"
          },
          "데스크톱에서 카드 100장을 top/left로 움직이면 한 프레임에 1.0ms였습니다. 마감 16.7ms의 6% 정도입니다. 데스크톱에서만 확인하면 이 코드에 문제가 있다고 느낄 이유가 없습니다.",
          "CPU를 6배 느리게 하자 같은 코드가 6.2ms로 늘었습니다. 그중 Paint가 3.2ms로 절반 정도를 차지했습니다. 60Hz 마감은 지키지만 120Hz 마감 8.3ms에는 여유가 거의 없습니다. 카드를 300장으로 늘리면 19.5ms가 되어 60Hz 마감도 넘깁니다. 81프레임 중 66프레임, 열 프레임에 여덟 꼴로 작업 시간이 16.7ms를 넘겼습니다.",
          "같은 6배 감속에 카드 100장을 transform으로 움직이면 애니메이션 도중 메인 스레드의 Style·Layout·Paint 시간이 0ms였습니다. 이 애니메이션 때문에 메인 스레드가 다시 계산하거나 칠한 것은 없었습니다."
        ]
      },
      {
        heading: "해석",
        body: [
          "이번 조건에서 top/left 쪽 수치는 조건을 바꾼 비율과 비슷하게 늘었습니다. CPU를 6배 느리게 하니 1.0ms가 6.2ms가 됐고, 카드를 3배 늘리니 6.2ms가 19.5ms가 됐습니다. 매 프레임 Layout과 Paint를 다시 하는 구조라 CPU가 느려지거나 요소가 많아지면 그 비용이 프레임마다 쌓입니다. 데스크톱에서 부드러웠던 건 마감까지 여유가 넉넉해 이 비용이 가려졌기 때문입니다.",
          "transform이 0ms인 이유는 애니메이션이 메인 스레드 밖에서 돌기 때문입니다. CSS transition으로 돌린 transform은 보통 컴포지터 스레드가 이미 그려 둔 레이어를 옮기기만 하고, GPU 도움도 받습니다. 그래서 메인 스레드가 다른 일로 바빠도 애니메이션은 부드럽게 이어집니다.",
          "transform을 쓰기만 하면 무조건 컴포지터가 맡는 건 아닙니다. CSS transition, animation이나 Web Animations API로 돌려야 컴포지터로 넘어갑니다. JavaScript로 매 프레임 style.transform을 바꾸면 Layout은 피해도 메인 스레드가 매 프레임 스타일 계산은 해야 합니다. 이번 측정의 0ms도 CSS transition으로 돌린 결과입니다.",
          "카드 100장, 6배 감속에서 60Hz 마감을 지켰다고 안심하기도 어렵습니다. 실제 앱에서는 애니메이션만 돌지 않고 JavaScript 로직, 이미지 디코딩, 가비지 컬렉션이 같은 프레임에 끼어듭니다. 그래서 마감을 지켰는지보다 여유가 얼마나 남았는지를 봐야 합니다."
        ]
      },
      {
        heading: "실무 기준",
        body: [
          "세미나에서는 측정 결과를 보고 기준을 이렇게 정리했습니다. 길게 이어지거나 요소가 많은 애니메이션은 transform과 opacity로 움직입니다. 비싼 속성을 아예 쓰지 말라는 뜻은 아닙니다. hover 때 버튼 색이 한 번 바뀌는 정도는 Paint가 생겨도 요소가 하나라 부담이 작고, 실측에서도 카드 100장이 데스크톱에서 1.0ms였습니다. 문제가 되는 건 요소가 많거나, 움직임이 길게 이어지거나, 저사양 기기일 때입니다.",
          "다른 요소를 실제로 밀어내야 해서 레이아웃이 진짜 바뀌어야 한다면 FLIP을 씁니다. First에서 처음 위치를 재고, 레이아웃을 바꾼 뒤 Last에서 새 위치를 잽니다. Invert에서 그 차이만큼 transform으로 원래 자리에 되돌려 놓고, Play에서 transform을 풀며 재생합니다. 비싼 측정은 시작할 때 한 번만 하고, 움직이는 동안에는 transform만 바뀝니다.",
          {
            type: "code",
            language: "javascript",
            caption: "FLIP의 기본 형태. 세미나 슬라이드의 예시를 핵심만 줄인 코드이고, 요소에 걸린 기존 transition은 꺼 둔 상태를 가정합니다.",
            code: "const first = el.getBoundingClientRect();   // First\nel.classList.add('moved');                  // 레이아웃 변경\nconst last = el.getBoundingClientRect();    // Last\n\nconst dx = first.left - last.left;          // Invert\nconst dy = first.top - last.top;\n\nel.animate(                                 // Play\n  [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],\n  { duration: 300 }\n);"
          },
          "카드가 여러 장이면 모든 카드의 First를 먼저 재고, 배치를 한 번에 바꾸고, 모든 카드의 Last를 잰 다음 애니메이션을 한꺼번에 적용합니다. 읽기와 쓰기를 섞으면 브라우저가 Layout을 계속 다시 하기 때문입니다. React에서는 Framer Motion(현재 이름은 Motion)의 layout 속성이 같은 일을 자동으로 처리합니다. 다만 이것도 결국 FLIP이라 시작할 때 측정이 들어가므로, 요소가 수백 개면 필요한 곳에만 붙이는 편이 낫습니다.",
          "판단이 애매하면 재 보는 게 가장 빠릅니다. 이번 측정에서 아쉬운 점은 휴대폰을 CPU 감속으로만 흉내 냈다는 것입니다. 정확한 값이 필요하면 실기기를 연결해 원격 디버깅하면 됩니다. 안드로이드는 chrome://inspect로, 아이폰은 Mac Safari의 Web Inspector로 볼 수 있습니다. transform 쪽은 카드 100장 조건만 쟀기 때문에, 300장에서도 0ms가 유지되는지는 아직 확인하지 않았습니다."
        ]
      }
    ]
  },
  {
    slug: "booth-order-alert-audiocontext-suspended",
    number: "17",
    title: "축제 주문 부스에서 새 주문 알림음이 울리지 않던 문제, suspended 상태의 AudioContext",
    excerpt: "주문이 들어올 때마다 new AudioContext()로 소리를 냈는데, 사용자 조작 없이 만든 컨텍스트는 suspended 상태라 아무 소리도 나지 않았습니다. 컨텍스트를 하나만 두고 화면을 누를 때 resume()하도록 바꾸고, 소리가 꺼져 있으면 화면에 드러나게 했습니다.",
    date: "2026.10.07.",
    tags: [
      "Web Audio",
      "React",
      "UX"
    ],
    category: "dev",
    tone: "blue",
    mark: "AC",
    readTime: "5 min read",
    lead: "학교 축제 부스에서 쓸 주문 웹앱을 만들었습니다. 손님이 테이블에서 주문하면 관리자 화면이 알림음을 내야 하는데, 그 소리가 울리지 않았습니다.",
    sections: [
      {
        heading: "알림음이 한 번도 울리지 않았다",
        body: [
          "손님은 테이블의 QR 코드로 들어와 메뉴를 고르고 주문합니다. 부스 안쪽에서는 관리자 화면을 띄워 두고, 이 화면이 4초마다 서버에서 주문 목록을 받아 와, 직전 조회보다 번호가 큰 입금 대기 주문이 있으면 알림음을 냅니다. 시끄러운 부스에서 화면만 보고 있을 수는 없으니 소리가 핵심이었습니다.",
          "그런데 새 주문이 목록에는 잘 뜨는데 소리가 나지 않았습니다. 소리를 내는 코드는 주문마다 실행되고 있었는데 스피커로는 아무것도 나오지 않았습니다."
        ]
      },
      {
        heading: "사용자 조작 밖에서 만든 AudioContext는 잠겨 있다",
        body: [
          "당시 코드는 주문이 들어올 때마다 new AudioContext()로 컨텍스트를 새로 만들어 소리를 냈습니다. 그런데 이 코드는 4초 주기의 폴링 콜백 안에서 실행됐습니다.",
          "브라우저의 자동 재생 정책은 사용자가 화면을 누르거나 키를 누르는 동작 없이 만들어진 AudioContext를 suspended 상태로 시작시킵니다. suspended 상태의 컨텍스트에 소리를 예약해도 예외는 나지 않고, 시간이 흐르지 않으니 소리도 나오지 않습니다. 폴링은 타이머가 부른 것이라 사용자 조작으로 치지 않습니다. 그래서 주문마다 새로 만든 컨텍스트는 매번 잠긴 채로 태어났습니다."
        ]
      },
      {
        heading: "컨텍스트 하나를 화면을 누를 때 깨운다",
        body: [
          "고친 방법은 컨텍스트를 모듈에 하나만 두고, 사용자가 화면을 누르거나 키를 누를 때 resume()으로 깨우는 것입니다. 한 번 running이 된 컨텍스트는 그 뒤로 타이머 안에서 써도 소리가 납니다. 소리를 낼 때는 상태부터 확인하고, running이 아니면 아무것도 하지 않고 false를 돌려줍니다.",
          {
            type: "code",
            language: "javascript",
            caption: "pages/admin.js에서 발췌",
            code: "let audio = null;\n\nfunction unlockAudio() {\n  try {\n    audio ??= new (window.AudioContext || window.webkitAudioContext)();\n    if (audio.state === 'running') return Promise.resolve(true);\n    return audio.resume().then(() => audio.state === 'running', () => false);\n  } catch {\n    return Promise.resolve(false);\n  }\n}\n\n// 컴포넌트 안: 누를 때마다 깨우고, 결과를 화면 상태로 남긴다\nconst wake = () => {\n  unlockAudio().then(setReady);\n  keepAwake();\n};\nwindow.addEventListener('pointerdown', wake);\nwindow.addEventListener('keydown', wake);"
          },
          "소리가 꺼져 있으면 화면에서 바로 알 수 있어야 했습니다. 관리자가 화면을 한 번도 누르지 않은 채 기다리면 고친 코드도 똑같이 무음입니다. 그래서 알림 소리 설정이 켜져 있는데 컨텍스트가 running이 아니면 주문 목록 바로 위에 \"여기를 눌러 알림 소리를 켜 주세요 (지금은 소리가 안 나요)\"라는 큰 버튼을 띄우고, 실제로 소리가 나는지 미리 들어 볼 수 있게 \"소리 시험\" 버튼도 두었습니다. 다른 앱에 다녀오면 visibilitychange 때 상태를 다시 확인해 버튼을 다시 보여 줍니다."
        ]
      },
      {
        heading: "놓친 주문은 다시 울리되, 밤새 울리지는 않게",
        body: [
          "소리 자체도 부스 소음에 맞게 바꿨습니다. 사각파로 880Hz와 1175Hz를 번갈아 여섯 번 울리고, 안드로이드에서는 진동을, 알림을 허용한 브라우저에서는 시스템 알림도 함께 보냅니다. 들어온 지 1분이 안 된 주문 카드는 테두리가 깜빡입니다.",
          "한 번 울리고 끝나면 바쁠 때 놓칠 수 있어서, 입금 대기 주문이 남아 있으면 30초마다 다시 울리게 했습니다. 그런데 기획을 다시 검토하면서 구멍이 하나 보였습니다. 주문만 하고 입금하지 않은 손님이 있으면 그 주문 하나 때문에 알림이 끝없이 울립니다. 그래서 10분이 넘도록 입금 확인이 안 된 주문은 재알림 대상에서 빼고, 카드에 \"10분 넘음\" 표시만 남겼습니다.",
          {
            type: "code",
            language: "javascript",
            caption: "pages/admin.js에서 발췌. 새 주문 알림과 재알림 조건",
            code: "const STALE_MIN = 10; // 이 시간(분)이 넘도록 입금 확인이 안 된 주문은 재알림에서 뺀다\n\nif (fresh.length) {\n  if (soundRef.current) beep();\n  nudge(/* 테이블 번호와 금액 */);\n  lastRing.current = Date.now();\n} else if (\n  soundRef.current && Date.now() - lastRing.current > 30000 &&\n  waiting.some((o) => Date.now() - new Date(o.created_at).getTime() < STALE_MIN * 60000)\n) {\n  beep();\n  lastRing.current = Date.now();\n}"
          },
          "마지막으로 화면이 꺼지면 폴링도 알림도 멈추기 때문에, 관리자 화면에서 Screen Wake Lock을 요청해 화면이 저절로 꺼지지 않게 했습니다. 다른 앱에 다녀오면 잠금 방지가 풀리므로 화면이 다시 보일 때마다 새로 요청합니다."
        ]
      },
      {
        heading: "확인한 것",
        body: [
          "로컬 Chrome에서 처음에는 suspended였던 컨텍스트가 화면을 한 번 누른 뒤 running으로 바뀌는 것, 그 뒤 새 주문이 들어오면 누르지 않아도 소리가 자동으로 나는 것, 입금 대기 주문이 남아 있을 때 30초 뒤 다시 울리는 것을 보고 배포했습니다. 재알림 제외는 10분 넘은 미입금 주문만 남겨 둔 상태에서 40초 동안 재알림이 울리지 않는 것으로 확인했고, Wake Lock 획득도 같은 로컬 Chrome에서 확인했습니다."
        ]
      },
      {
        heading: "웹으로는 막을 수 없는 것들",
        body: [
          "고쳤다고 모든 기기에서 소리가 나는 건 아닙니다. 아이폰과 아이패드는 무음 스위치가 켜져 있으면 웹 페이지의 소리가 나지 않습니다. 화면이 꺼지면 주문 확인이 멈추고, 탭이 뒤로 가면 브라우저가 타이머를 늦춰 알림이 제때 울리지 않습니다. Wake Lock을 지원하지 않거나 거절하는 기기에서는 기기 설정에서 자동 잠금을 직접 꺼야 합니다. 이런 부분은 코드로 해결하지 못하니, 관리자 기기를 어떻게 세워 둘지는 운영 쪽에서 따로 챙겨야 합니다.",
          "브라우저에서 소리는 권한에 가깝습니다. 소리가 날지 말지를 브라우저가 정하니, 코드는 지금 소리가 나는 상태인지 확인하고 아니라면 사용자가 바로 알 수 있게 보여 줘야 했습니다. 오류 없이 조용히 실패하는 기능일수록 그 상태를 화면에 꺼내 놓는 편이 고치기도 쓰기도 편했습니다."
        ]
      }
    ]
  },
  {
    slug: "electron-dmg-helper-nfd-crash",
    number: "16",
    title: "맥에서 dmg로 설치한 Electron 앱이 창 없이 멈추던 문제, 한글 앱 이름의 NFC와 NFD",
    excerpt: "dmg로 설치한 앱을 열면 창이 뜨지 않고 멈춘 것처럼 보였는데, 실제로는 헬퍼 앱 이름과 Info.plist의 CFBundleName이 서로 다른 유니코드 정규화(NFD, NFC)로 적혀 있어 생긴 크래시였습니다. 서명 직전에 CFBundleName을 디스크 이름과 같은 NFD로 맞춰 해결했습니다.",
    date: "2026.10.06.",
    tags: [
      "Electron",
      "macOS",
      "Unicode"
    ],
    category: "dev",
    tone: "green",
    mark: "NF",
    readTime: "6 min read",
    lead: "유성구 당직 주차민원 분석 프로그램의 맥용 dmg를 새로 뽑아 앱을 열었더니 창이 뜨지 않았습니다. 멈춘 줄 알았던 앱은 시작하자마자 죽고 있었고, 원인은 한글 앱 이름이 디스크와 설정 파일에 서로 다른 방식으로 적혀 있던 데 있었습니다.",
    sections: [
      {
        heading: "빌드는 끝났는데 앱이 뜨지 않는다",
        body: [
          "이 프로그램은 Next.js로 만든 화면을 Electron 41.8이 감싸고, electron-builder로 맥용 dmg와 윈도우용 설치 파일을 만듭니다. 예전에 빌드 자체가 멈춰서 한참 헤맨 적이 있는데, 그때는 iCloud로 동기화되던 node_modules가 원인이었습니다. 이번에는 빌드가 끝까지 돌았고 dmg도 정상적으로 나왔습니다.",
          {
            type: "link",
            href: "/blog/electron-build-hang-icloud",
            label: "이전 글: Electron 빌드가 멈춘 줄 알았는데 iCloud 동기화 때문이었다"
          },
          "문제는 그 dmg에서 꺼낸 앱이었습니다. 실행하면 대시보드 창이 나와야 하는데 아무 창도 뜨지 않았고, 프로세스는 끝나지 않은 채 그대로 있었습니다. 겉보기에는 앱이 시작 단계에서 멈춘 것 같았습니다."
        ]
      },
      {
        heading: "멈춘 게 아니라 SIGTRAP으로 죽고 있었다",
        body: [
          "자세히 들여다보니 앱은 멈춘 게 아니었습니다. 시작 직후 SIGTRAP을 받고 크래시가 나고 있었습니다. 바로 꺼지지 않고 멈춘 것처럼 보인 건 창 크기와 위치를 저장하려고 쓰던 electron-store가 의존하는 when-exit 패키지 때문이었습니다. when-exit은 프로세스 종료 신호를 받으면 등록된 정리 콜백을 먼저 실행하려고 여러 신호에 핸들러를 걸어 두는데, 맥과 리눅스에서는 그 목록에 SIGTRAP이 들어 있습니다.",
          {
            type: "code",
            language: "javascript",
            caption: "패키징된 앱 안의 when-exit 코드(dist/node/signals.js)에서 발췌",
            code: "const Signals = ['SIGHUP', 'SIGINT', 'SIGTERM'];\nif (!IS_WINDOWS) {\n    Signals.push('SIGALRM', 'SIGABRT', 'SIGVTALRM', 'SIGXCPU', 'SIGXFSZ', 'SIGUSR2', 'SIGTRAP', 'SIGSYS', 'SIGQUIT', 'SIGIOT');\n}"
          },
          "크래시 신호가 기본 동작대로 곧장 프로세스를 끝내지 않고 이 핸들러를 먼저 거치면서, 앱은 크래시 사실을 드러내지 않은 채 창 없이 남아 있었습니다. 그러니 찾아야 할 것은 크래시의 원인이었습니다."
        ]
      },
      {
        heading: "같은 글자인데 다른 문자열",
        body: [
          "Electron 앱은 프로세스 하나로 돌지 않습니다. 메인 프로세스가 헬퍼 앱을 따로 띄우는데, 이 앱에는 기본 Helper와 GPU, Renderer, Plugin용까지 네 개가 있습니다. 헬퍼들은 앱 번들의 Contents/Frameworks 안에 들어 있고 Electron은 Info.plist의 CFBundleName 뒤에 \" Helper\"를 붙인 이름으로 헬퍼를 찾습니다. 이 앱이라면 \"유성구 당직 주차민원 분석 Helper.app\"입니다.",
          "눈으로 보면 두 이름은 똑같습니다. 하지만 한글은 유니코드에서 두 가지로 적을 수 있습니다. \"유\"를 완성형 한 글자로 쓰는 NFC와, ㅇ과 ㅠ를 따로 적는 NFD입니다. electron-builder는 헬퍼 폴더 이름을 디스크에 NFD로 만들고, Info.plist의 CFBundleName은 NFC로 썼습니다. 화면에 보이는 글자는 같아도 문자열로는 다르니, Electron이 plist에서 조합한 헬퍼 이름과 실제 헬퍼 이름이 일치하지 않았습니다. 이 불일치를 고친 빌드에서 크래시가 사라졌으니, 원인은 여기라고 판단했습니다.",
          "문제가 있던 빌드를 열어 확인해 보면 차이가 그대로 보입니다. 같은 \"유성구 당직 주차민원 분석\"이 CFBundleName에서는 코드 포인트 14개, NFD로 풀면 32개입니다.",
          {
            type: "code",
            language: "bash",
            caption: "고치기 전 빌드의 Info.plist와 헬퍼 폴더 이름 정규화 확인(핵심만 줄인 코드)",
            code: "plutil -extract CFBundleName raw Contents/Info.plist \\\n  | python3 -c \"import sys,unicodedata as u; s=sys.stdin.read().strip(); print(len(s), u.is_normalized('NFC', s))\"\n# 14 True   <- CFBundleName은 NFC\n\nls Contents/Frameworks | python3 -c \"import sys,unicodedata as u; [print(l.strip(), u.is_normalized('NFD', l.strip())) for l in sys.stdin]\"\n# 유성구 당직 주차민원 분석 Helper.app True   <- 헬퍼 폴더는 NFD"
          }
        ]
      },
      {
        heading: "파일 이름이 아니라 Info.plist를 고쳤다",
        body: [
          "처음 떠올린 방법은 헬퍼 폴더 이름을 NFC로 바꿔 plist와 맞추는 것이었습니다. 이 방법은 코드 서명에서 막혔습니다. codesign이 NFD 이름을 요구해서, 파일 이름을 NFC로 바꾸면 서명이 깨졌습니다. 디스크 쪽은 건드릴 수 없으니 반대로 plist를 디스크에 맞추기로 했습니다.",
          "electron-builder에는 패키징을 마치고 서명하기 직전에 실행되는 afterPack 훅이 있습니다. 여기에 scripts/after-pack.cjs를 걸어 앱 번들의 Info.plist에서 CFBundleName을 NFD로 다시 쓰게 하고, electron-builder.yml에 afterPack 항목을 추가했습니다. 서명 전에 고치기 때문에 바뀐 plist까지 포함해 정상적으로 서명됩니다.",
          "고친 뒤 새로 만든 dmg를 마운트해 같은 방법으로 확인하니 CFBundleName이 코드 포인트 32개, NFD로 바뀌어 있었습니다. 이제 헬퍼 폴더 이름과 정규화 방식이 같습니다."
        ]
      },
      {
        heading: "패키징된 앱이 localhost:undefined를 열던 문제",
        body: [
          "크래시를 고치고 나니 문제가 하나 더 보였습니다. 패키징된 앱이 자기 안의 화면 대신 http://localhost:undefined/home을 열려고 했습니다. 원인은 개발 모드와 배포 모드를 가르는 isProd가 NODE_ENV만 보고 있었던 데 있었습니다.",
          {
            type: "code",
            language: "javascript",
            caption: "패키징된 앱의 electron/main/main.js(컴파일 결과)에서 발췌. 위가 고치기 전, 아래가 고친 뒤",
            code: "// 고치기 전\nconst isProd = process.env.NODE_ENV === 'production';\n\n// 고친 뒤\nconst isProd = electron_1.app.isPackaged || process.env.NODE_ENV === 'production';\n\n// isProd가 false면 개발 서버 주소를 연다\nconst port = process.argv[2];\nawait mainWindow.loadURL(`http://localhost:${port}/home`);"
          },
          "NODE_ENV는 빌드 스크립트를 돌리는 터미널에서 설정하는 환경 변수라, Finder에서 연 앱에 이 값이 있다는 보장이 없습니다. 값이 없으면 isProd가 false가 되어 개발 분기로 들어가고, 개발 서버 포트를 넘겨주는 인자도 없으니 주소에 undefined가 박힙니다. 패키징 여부는 Electron이 app.isPackaged로 알려 주므로 이 값을 먼저 보게 바꿨습니다. 같은 코드가 윈도우 설치 파일에도 들어가 있어서 exe도 다시 빌드해야 한다고 기록해 두었습니다."
        ]
      },
      {
        heading: "확인한 것과 남은 것",
        body: [
          "새로 만든 dmg에서 앱을 꺼내 실행하자 대시보드 창이 정상적으로 떴고, 서명 검증도 통과했습니다. 기존 배포 폴더의 dmg는 이 빌드로 교체했습니다.",
          "이번에 시간을 아낀 건 \"멈춘다\"를 그대로 믿지 않고 프로세스가 실제로 어떤 상태인지 먼저 본 것이었습니다. 멈춤인 줄 알고 무한 루프나 데드락을 찾았다면 한참 돌아갔을 겁니다. 그리고 한글 이름은 화면에서 같아 보여도 NFC와 NFD 중 어느 쪽인지에 따라 다른 문자열이 됩니다. 맥 앱 이름이나 파일 경로에 한글이 들어가면, 이름을 비교하는 코드가 있는지부터 의심해 볼 생각입니다."
        ]
      }
    ]
  },
  {
    slug: "kracker-room-leak-collider-120hz",
    number: "15",
    title: "캠프가 끝난 멀티플레이 게임을 다시 열었더니, 방은 안 지워지고 총알은 120Hz에서 끊겼다",
    excerpt: "Socket.IO 서버가 disconnect 시점에 이미 비어 있는 socket.rooms를 읽어 빈 방을 하나도 지우지 못하고 있었습니다. disconnecting으로 옮기고 총알과 벽 collider 이중 등록, 60Hz 고정 물리 스텝, CSS로 늘린 캔버스까지 같은 방식으로 고친 기록입니다.",
    date: "2026.09.28.",
    tags: [
      "Socket.IO",
      "Phaser",
      "게임개발"
    ],
    category: "dev",
    tone: "mono",
    mark: "KR",
    readTime: "8 min read",
    lead: "Kracker는 2025년 8월 크래프톤 정글 캠프에서 팀으로 6일 동안 만든 멀티플레이 웹 슈팅 게임입니다. 캠프가 끝나고 1년 뒤인 2026년 9월, 제 개인 포크에서 혼자 이 게임을 다시 고치기 시작했고 이 글은 그때 찾은 서버와 프레임 쪽 버그 네 가지를 정리한 것입니다.",
    sections: [
      {
        heading: "다시 열어 본 게임의 상태",
        body: [
          "구조는 React와 Phaser 3로 만든 클라이언트, Socket.IO로 방과 전투 이벤트를 중계하는 Node 서버입니다. 캠프 마지막 날 시연은 됐지만 6일 일정에 맞추느라 서버는 클라이언트가 보낸 값을 거의 그대로 믿었고 GameScene.ts 한 파일이 3,400줄을 넘겨 있었습니다.",
          "CRA를 Vite로 옮긴 다음 서버 코드를 처음부터 읽으며 버그 목록을 만들었습니다. 이 글은 그중 원인이 가장 덜 드러나 있던 방 정리 버그와, 클라이언트의 충돌·프레임·화면 비율 버그 세 가지를 다룹니다. 수정은 모두 개인 포크에서 PR #2, #3, #11, #15로 main에 합쳤습니다."
        ]
      },
      {
        heading: "나간 플레이어의 방이 지워지지 않는다",
        body: [
          "서버는 방을 Map에 담아 관리하고 동시에 열 수 있는 방을 5개로 제한합니다. 플레이어가 나가면 leaveAllRooms가 그 소켓이 들어가 있던 방을 돌면서 플레이어를 빼고 방이 비면 Map에서 지웁니다. 이 함수는 연결이 끊길 때도 호출되고 있었습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "server/src/server.ts의 leaveAllRooms 앞부분. 정리 대상 방 목록을 socket.rooms에서 얻는다.",
            code: "function leaveAllRooms(socket: any) {\n  const joined = [...socket.rooms].filter((r) => r !== socket.id);\n  for (const rid of joined) {\n    const room = rooms.get(rid);\n    // ...플레이어 제거, 비었으면 rooms.delete(rid)\n  }\n}"
          },
          "문제는 호출 시점이었습니다. 원래 코드는 이 함수를 socket.on(\"disconnect\")에서 불렀습니다. Socket.IO는 disconnect 이벤트를 내보내기 전에 소켓을 모든 방에서 이미 빼 둡니다. 그래서 이 시점의 socket.rooms는 비어 있고 joined는 항상 빈 배열이 됩니다. 반복문이 한 번도 돌지 않으니 브라우저를 닫고 나간 플레이어는 서버 상태에 그대로 남고 방도 지워지지 않습니다.",
          "방 개수 제한이 5개라는 점과 겹치면 결과가 나빠집니다. 코드상 연결이 끊긴 채 남은 방이 다섯 개 쌓이면 새 방 생성이 ROOM_LIMIT로 거절됩니다. 에러 로그도 남지 않아서 증상만 보면 원인을 짐작하기 어려운 종류였습니다.",
          "수정은 이벤트 이름 하나였습니다. Socket.IO에는 방을 떠나기 직전에 발생하는 disconnecting 이벤트가 있고 이때는 socket.rooms가 아직 채워져 있습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "PR #2의 실제 수정. 이벤트만 바꿨다.",
            code: "// 연결 종료: \"disconnect\" 시점엔 socket.rooms 가 이미 비어 있으므로 \"disconnecting\" 에서 정리\nsocket.on(\"disconnecting\", () => {\n  console.log(`[DISCONNECT] ${socket.id}`);\n  leaveAllRooms(socket);\n});"
          },
          "같은 PR에서 핸들러 전체를 try/catch로 감싸고 payload를 검증했고 방과 사수를 payload가 아니라 소켓에서 판정하게 바꿨습니다. 이런 회귀를 다시 손으로 확인하지 않으려고 npm run smoke 스크립트도 추가했습니다. 두 클라이언트를 붙여 게임 도중 한쪽을 끊고 남은 쪽이 승리하고 방이 대기 상태로 돌아오는지를 assert로 확인합니다. 빈 방 삭제와 방 개수 제한이 풀리는지까지는 이 스크립트가 직접 검사하지 않아서 다음에 추가할 항목으로 남겨 두었습니다."
        ]
      },
      {
        heading: "유령 탄이 벽에서 사라진다, 같은 충돌을 두 곳에서 등록",
        body: [
          "이 게임은 라운드가 끝날 때마다 증강을 고르는데, 유령 탄(벽 통과), 튕김, 관통, 폭발, 넉백 증강이 제대로 동작하지 않았습니다. 원인은 여러 갈래였고 여기서는 벽과 관련된 유령 탄과 튕김만 다룹니다. 유령 탄을 골라도 총알이 벽에 맞으면 그냥 사라졌고 튕김 탄도 반사되지 않고 사라졌습니다.",
          "증강 규칙은 CollisionSystem의 총알과 플랫폼 collider에 들어 있었습니다. 유령 탄이면 충돌을 무시하고 튕김이 남아 있으면 반사시키는 식입니다. 그런데 GameScene을 따라가 보니 같은 총알 그룹과 같은 플랫폼 그룹에 collider가 한 번 더 등록되고 있었습니다. ShootingManager.setupCollisions가 등록한 이 두 번째 collider는 증강을 보지 않고 벽에 닿는 순간 총알을 터뜨렸습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "수정 전 ShootingManager.setupCollisions. 증강과 상관없이 벽에 닿으면 hit()을 부른다.",
            code: "this.scene.physics.add.collider(\n  bulletGroup,\n  platformGroup,\n  (bulletSprite: any, platform: any) => {\n    const bulletRef = bulletSprite.getData(\"__bulletRef\");\n    if (bulletRef && typeof bulletRef.hit === \"function\") {\n      bulletRef.hit(bulletSprite.x, bulletSprite.y);\n      // ...\n    }\n  }\n);"
          },
          "Arcade 물리는 등록된 collider를 모두 실행하니, CollisionSystem이 유령 탄이라 통과시켜도 다른 collider가 총알을 지웁니다. GameScene에서 setupCollisions 호출을 지워 충돌 처리를 CollisionSystem 한 곳으로 모았습니다. 유령 탄은 processCallback에서 false를 돌려 분리 자체를 건너뛰고 튕김은 남은 횟수가 있을 때 setBounce(1)을 줘서 Arcade가 맞은 면을 기준으로 반사하게 했습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "CollisionSystem의 processCallback. 핵심만 줄인 코드.",
            code: "((obj1: any, obj2: any) => {\n  const b = obj1?.getData?.(\"__isBullet\") ? obj1 : obj2;\n  if (b?.getData?.(\"__ghost\")) return false;\n  // 바운스 잔여가 있으면 Arcade 가 충돌면 기준으로 반사하도록\n  const bounceLeft = b?.getData?.(\"__bounce\") || 0;\n  b?.body?.setBounce?.(bounceLeft > 0 ? 1 : 0);\n  return true;\n})"
          },
          "GameScene에서는 호출만 지웠기 때문에 setupCollisions 메서드는 아직 남아 있습니다. 나중에 지워야 할 코드입니다. PR #3에서는 이 수정과 함께 쓰이지 않는 멤버 35개쯤을 지워 GameScene을 3,422줄에서 2,878줄로 줄였고 다음 PR에서 원격 플레이어 관리를 RemotePlayerManager로 분리해 2,254줄까지 줄였습니다. 정리한 이유는 줄 수보다, 같은 일을 하는 코드가 두 곳에 있으면 이번처럼 한쪽이 다른 쪽을 덮어쓴다는 걸 봤기 때문입니다."
        ]
      },
      {
        heading: "120Hz 화면에서 총알이 끊긴다, 60Hz 고정 물리 스텝",
        body: [
          "120Hz 모니터에서 플레이하면 총알이 부드럽게 날아가지 않고 계단처럼 끊겨 보였습니다. Phaser Arcade 물리는 기본값이 60Hz 고정 스텝입니다. 화면은 1초에 120번 그리는데 물리 위치는 60번만 갱신되니, 같은 위치가 두 프레임씩 그려지고 그다음 프레임에 두 칸을 건너뜁니다. 빠르게 직선으로 움직이는 총알에서 이게 가장 잘 보였습니다.",
          "fixedStep을 끄면 물리가 렌더 프레임마다 실제 경과 시간만큼 진행됩니다. 프레임 간격이 들쭉날쭉해지면 빠른 총알이 얇은 벽을 뚫을 위험이 있는데, 이 게임은 CollisionSystem이 매 프레임 이전 위치와 현재 위치를 잇는 선분으로 벽을 검사하는 CCD 스윕을 이미 하고 있어서 일반 탄은 그쪽에서 걸립니다. 유령 탄과 튕김 탄은 이 스윕에서 빠지고 Arcade collider가 처리합니다. 플레이어 이동도 delta 시간 기준으로 적분하고 있어 프레임 수가 바뀌어도 속도가 그대로였습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "kracker/src/game/GameManager.ts의 게임 설정 일부 (PR #15).",
            code: "arcade: {\n  debug: false,\n  gravity: { y: 0, x: 0 }, // 커스텀 중력 사용\n  // 물리를 화면 프레임마다 진행 (기본 60Hz 고정 스텝이면 120Hz 화면에서 총알이 끊겨 보임)\n  // 빠른 총알의 벽 관통은 CollisionSystem 의 CCD 스윕이 막음\n  fixedStep: false,\n},\n// 고주사율(120/144Hz) 화면에서 제 프레임을 내도록\nfps: { target: 120, smoothStep: true },"
          },
          "fps target 120은 목표 설정일 뿐이라 실제로 그 안에 들어오는지는 따로 쟀습니다. 120fps의 한 프레임 예산은 8.3ms입니다. 같은 PR에서 총알 텍스처를 발사할 때마다 새로 만들던 것을 반지름별로 하나씩 공유하게 바꿨고 gl.finish로 GPU 작업까지 기다리게 해서 1080p, 광원 12개 조건으로 프레임 비용을 쟀습니다. 커밋과 PR에 남긴 두 번의 측정에서 p50이 3.1ms와 3.7ms, 최악값이 4.6ms(p99)와 5.0ms(최대)로, 둘 다 예산 안이었습니다. 제 개발 환경 한 대에서 잰 값이라, 사양이 낮은 기기에서는 다시 확인해야 합니다."
        ]
      },
      {
        heading: "캐릭터가 타원으로 보인다, CSS로 늘린 캔버스",
        body: [
          "마지막은 화면 비율 문제입니다. 16:9가 아닌 창에서 게임 전체가 가로나 세로로 늘어나 동그란 캐릭터가 타원으로 보였습니다. Phaser는 이미 Scale.FIT 모드로 설정돼 있었습니다. FIT은 비율을 지키면서 창에 맞추고 남는 공간을 비워 둡니다.",
          "그런데 캔버스를 감싼 styled 컴포넌트가 canvas의 width와 height를 100% !important로 덮어쓰고 있었습니다. Phaser는 비율에 맞춰 계산한 크기를 캔버스의 인라인 style로 넣는데, 스타일시트의 !important는 인라인 스타일보다 우선합니다. 그래서 캔버스가 컨테이너에 꽉 채워졌고 비율이 다른 창에서는 그림이 그대로 찌그러졌습니다.",
          {
            type: "code",
            language: "diff",
            caption: "kracker/src/components/RoundsGame.tsx의 수정 (PR #11). 크기 계산을 Phaser에 돌려줬다.",
            code: "+  /* 크기/가운데 정렬은 Phaser Scale.FIT 이 비율을 유지하며 처리 (강제로 100% 늘리면 찌그러짐) */\n   & > canvas {\n-    width: 100% !important;\n-    height: 100% !important;\n-    margin: 0;\n     padding: 0;\n     display: block;"
          },
          "세 줄을 지우자 비율이 다른 창에서는 레터박스가 생기고 캐릭터는 원래 모양을 유지했습니다."
        ]
      },
      {
        heading: "확인한 것과 남은 것",
        body: [
          "서버 쪽은 smoke 스크립트로, 클라이언트는 브라우저에서 2인 전투를 처음부터 끝까지 돌려 확인했습니다. 명중으로 체력이 100에서 0까지 내려가고 라운드 결과와 증강 선택, 부활이 이어지고 튕김 증강을 고른 총알이 벽에서 반사되는 것까지 봤습니다.",
          "아직 못 한 것도 있습니다. 게임 도중 새로고침하면 같은 자리로 돌아오는 재접속은 플레이어를 소켓 ID가 아니라 토큰으로 식별하도록 바꿔야 해서 남겨 뒀고 지금은 방에 속하지 않은 연결을 홈으로 돌려보내는 데까지만 했습니다.",
          "네 버그 모두 우리 코드만 읽어서는 보이지 않았습니다. Socket.IO가 disconnect 전에 방을 비운다는 것, Arcade가 등록된 collider를 전부 실행한다는 것, 물리 스텝이 기본 60Hz라는 것, 스타일시트의 !important가 인라인 크기를 이긴다는 것을 확인하고 나서야 원인이 잡혔습니다. 캠프 때는 동작하는 화면을 만드는 데 6일을 다 썼고 다시 열었을 때는 라이브러리가 무엇을 언제 하는지를 하나씩 확인하는 데 시간을 썼습니다."
        ]
      }
    ]
  },
  {
    slug: "backdrop-filter-modal-portal",
    number: "14",
    title: "생성 모달이 244px 폭으로 잘려 나온 이유, backdrop-filter와 position: fixed",
    excerpt: "생성 모달이 화면이 아니라 모달을 품은 패널 폭에 갇혀 244px로 잘렸습니다. 패널의 backdrop-filter가 fixed 요소의 기준 상자를 바꾼 것이 원인이었고 모달과 날짜 팝오버를 createPortal로 document.body에 올려 해결했습니다.",
    date: "2026.08.19.",
    tags: [
      "React",
      "CSS",
      "디버깅"
    ],
    category: "dev",
    tone: "blue",
    mark: "BF",
    readTime: "6 min read",
    lead: "연구실 협업 워크스페이스 Mobi:ON에서 프로젝트 생성 모달을 띄웠더니 화면 가운데가 아니라 왼쪽 패널 안에 244px 폭으로 끼어서 나왔습니다. position: fixed에 inset: 0을 줬는데도 그랬습니다. 원인은 모달 코드가 아니라 모달을 감싼 패널의 backdrop-filter였습니다.",
    sections: [
      {
        heading: "증상, fixed인데 화면을 덮지 못한다",
        body: [
          "Mobi:ON은 Next.js로 만든 업무용 워크스페이스입니다. 채팅과 프로젝트 관리를 한 화면에 두려고 따로 있던 /tasks 페이지를 /mobion 안으로 합치고 왼쪽에 56px짜리 아이콘 레일을 달아 두 모드를 오가게 바꾸는 작업을 하고 있었습니다.",
          "이 작업을 마치고 전체 브랜치를 리뷰하다가 모달 문제를 찾았습니다. 사이드바의 \"프로젝트 추가\"를 누르면 반투명 배경이 화면 전체를 덮고 카드가 가운데에 떠야 합니다. 그런데 실제로는 배경도 카드도 모달을 품은 패널 안에만 그려졌고 카드는 244px 폭으로 잘렸습니다.",
          "모달 오버레이 스타일 자체에는 이상한 곳이 없었습니다. 뷰포트를 덮는 전형적인 코드입니다.",
          {
            type: "code",
            language: "typescript",
            caption: "src/components/modal-styles.ts의 오버레이. 뷰포트 기준이라면 화면 전체를 덮어야 한다.",
            code: "export const ModalOverlay = styled.div`\n  position: fixed;\n  inset: 0;\n  z-index: 50;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: var(--overlay);\n`;"
          }
        ]
      },
      {
        heading: "원인, backdrop-filter가 기준 상자를 만든다",
        body: [
          "position: fixed는 보통 뷰포트를 기준으로 배치됩니다. 그런데 이 규칙에는 예외가 있습니다. 조상 요소 중 하나라도 transform, filter, backdrop-filter, perspective 같은 속성을 가지면 그 조상이 fixed 자손의 containing block이 됩니다. 이때 inset: 0은 화면이 아니라 그 조상의 네 변을 가리킵니다.",
          "오버레이가 정확히 패널 크기만큼만 그려진다는 점에서 패널 쪽 스타일을 먼저 봤습니다. 사이드바와 오른쪽 메인 패널 모두 반투명 유리 질감을 내려고 backdrop-filter를 쓰고 있었습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "src/components/ProjectSidebarList.tsx의 사이드바. 이 blur 한 줄이 안에 든 fixed 모달의 기준을 바꾼다.",
            code: "const Sidebar = styled.div`\n  width: 240px;\n  flex-shrink: 0;\n  background: var(--panel-wash);\n  backdrop-filter: blur(12px) saturate(140%);\n  -webkit-backdrop-filter: blur(12px) saturate(140%);\n  padding: 12px;\n  overflow-y: auto;\n`;"
          },
          "모달은 패널 컴포넌트 안에서 렌더되고 있었으니, 오버레이의 inset: 0은 뷰포트가 아니라 패널을 기준으로 계산됐습니다. 카드 폭도 min(340px, calc(100% - 48px))이어서 이 100%가 패널 기준으로 계산됐고, 그래서 화면 폭과 상관없이 좁게 잘렸습니다. 배치 기준 자체가 패널이라 z-index를 아무리 올려도 풀리지 않습니다.",
          "선택지는 두 가지였습니다. 패널에서 backdrop-filter를 빼거나, 모달을 패널 밖으로 꺼내는 것입니다. 앞쪽은 유리 질감을 포기해야 하고 나중에 다른 패널에 같은 효과가 붙으면 문제가 다시 생깁니다. 그래서 모달이 어떤 조상을 만나도 영향을 받지 않게 DOM 위치를 바꾸기로 했습니다."
        ]
      },
      {
        heading: "해결, 모달을 document.body로 포털한다",
        body: [
          "React의 createPortal을 쓰면 컴포넌트 트리에서는 그 자리에 있으면서 실제 DOM은 다른 노드 아래에 붙일 수 있습니다. 상태와 props, 이벤트 전파는 React 트리를 따르기 때문에 모달 로직은 그대로 두고 DOM 위치만 document.body로 옮겼습니다.",
          {
            type: "code",
            language: "tsx",
            caption: "ProjectSidebarList.tsx의 생성 모달. 입력 필드와 버튼은 생략한, 핵심만 줄인 코드.",
            code: "function CreateProjectModal({ data }: { data: TasksData }) {\n  const { overlayRef, cardRef, close } = useModalEnterAnimation(() =>\n    data.setShowCreateProject(false),\n  );\n  useCloseOnEscape(close);\n\n  return createPortal(\n    <ModalOverlay ref={overlayRef} onClick={close}>\n      <ModalCard ref={cardRef} onClick={(e) => e.stopPropagation()}>\n        <ModalTitle>새 프로젝트 만들기</ModalTitle>\n        {/* ...입력 필드와 버튼... */}\n      </ModalCard>\n    </ModalOverlay>,\n    document.body,\n  );\n}"
          },
          "이 작업 브랜치는 그 뒤 한 번 유실돼서 8월 19일에 다시 구현했습니다. 다시 만들 때는 패널 안에서 열리는 프로젝트, 마일스톤, 태스크 생성 모달을 처음부터 포털로 렌더했고 이유를 공용 모달 스타일 파일 맨 위에 주석으로 남겼습니다. 다음에 모달을 추가하는 사람이 패널 안에 그냥 넣으면 같은 문제가 그대로 재현되기 때문입니다.",
          {
            type: "code",
            language: "typescript",
            caption: "modal-styles.ts 상단 주석(문장부호만 다듬음). 원인을 코드 옆에 남겨 같은 실수를 막는다.",
            code: "/**\n * Shared create-modal chrome.\n *\n * Render these through `createPortal(..., document.body)`. The workspace's\n * Sidebar and Main panels both set `backdrop-filter`, which makes them a\n * containing block for fixed-position descendants, so a modal nested inside one\n * collapses to that panel's width instead of filling the viewport.\n */"
          }
        ]
      },
      {
        heading: "같은 자리에서 나온 두 문제, 포커스와 날짜 팝오버",
        body: [
          "모달 위치를 고치면서 모달이 어디에 정의돼 있는지도 다시 봤습니다. 처음에는 모달 컴포넌트 일부가 부모 컴포넌트 함수 안에 정의돼 있었습니다. 이렇게 하면 부모가 리렌더될 때마다 모달 함수가 새로 만들어지고 React는 이를 이전과 다른 컴포넌트 타입으로 봅니다. 타입이 바뀌면 React는 기존 트리를 언마운트하고 새로 마운트합니다. 입력창에 한 글자를 칠 때마다 부모 상태가 바뀌니, 타이핑 도중 입력창이 새로 만들어지면서 포커스가 풀립니다.",
          "프로젝트, 마일스톤, 태스크, 채널 생성 모달 네 개를 모두 모듈 스코프 함수로 옮겼습니다. 덤으로 모달이 열리는 순간에만 마운트되니, GSAP 진입 애니메이션 훅도 원하는 시점에 실행됐습니다. 이 이유도 모달 함수 위에 주석으로 적어 두었습니다. 재구현 뒤에는 소스를 대조해 부모 안에 중첩 정의된 모달이 0건이고 애니메이션 훅 호출이 4회로 모달 수와 같다는 걸 확인했습니다.",
          "다음 날 PR #50에서 네이티브 date input을 직접 만든 날짜 선택기로 바꿀 때도 같은 종류의 문제를 만났습니다. 달력 팝오버를 입력칸 아래에 absolute로 띄우면, 태스크 상세 패널과 생성 모달 카드가 각자 스크롤 영역(overflow-y: auto)이라 팝오버가 카드 경계에서 잘립니다. 그래서 팝오버도 document.body로 포털하고 좌표는 입력칸의 getBoundingClientRect로 직접 계산했습니다. 아래 공간이 달력 높이보다 좁으면 입력칸 위로 뒤집고 오른쪽 끝을 넘어가면 왼쪽 좌표를 당겨 화면 안에 맞춥니다.",
          {
            type: "code",
            language: "tsx",
            caption: "src/components/DatePicker.tsx에서 팝오버 위치를 정하는 부분.",
            code: "const r = wrapRef.current?.getBoundingClientRect();\nif (r) {\n  // flip above the field when the month would not fit below, and\n  // keep it inside the viewport on the right-hand edge\n  const below = window.innerHeight - r.bottom >= POP_HEIGHT + 8;\n  setAt({\n    top: below ? r.bottom + 4 : Math.max(8, r.top - POP_HEIGHT - 4),\n    left: Math.min(r.left, window.innerWidth - POP_WIDTH - 8),\n  });\n}"
          },
          "포털로 꺼내면 생기는 부작용도 따로 처리했습니다. 팝오버가 더는 입력칸의 DOM 자손이 아니라서, 바깥 클릭을 판정할 때 래퍼와 팝오버를 둘 다 검사합니다. fixed 좌표는 패널 스크롤을 따라가지 않으므로 스크롤이나 리사이즈가 일어나면 팝오버를 닫습니다. Escape는 캡처 단계에서 잡고 stopPropagation을 호출합니다. 이렇게 하지 않으면 달력만 닫으려던 Escape가 뒤에 있는 모달까지 닫아 버립니다. 팝오버의 z-index는 모달 오버레이(50)보다 높은 70으로 두었습니다."
        ]
      },
      {
        heading: "확인과 배운 점",
        body: [
          "재구현 직후에는 레포에 .env가 없어 로그인이 필요한 화면을 띄우지 못했고 타입체크와 프로덕션 빌드, 소스 대조까지만 확인한 상태로 PR에 미확인 항목을 적어 두었습니다. 이후 로컬 DB를 붙여 브라우저에서 모달, 입력 포커스, Escape가 실제로 동작하는 것을 확인했습니다.",
          "이 일 뒤로는 화면 위에 떠야 하는 요소를 만들 때 부모 컴포넌트 안에 정의하지 않고 패널 스타일의 영향을 받지 않도록 body로 포털하는 것을 기본으로 둡니다. 유실된 작업을 다시 만들면서 같은 실수를 하지 않은 것은 리뷰 때 찾은 원인을 문서와 주석으로 남겨 둔 덕분이었습니다."
        ]
      }
    ]
  },
  {
    slug: "hwpx-checker-false-match",
    number: "13",
    title: "표 폭 검사가 늘 \"일치\"였던 이유, 정규식이 한 번도 매칭되지 않았다",
    excerpt: "HWPX 양식의 표 폭을 원본과 대조하는 검사가 매번 일치라고 보고했지만 정규식이 한 건도 잡지 못해 빈 문자열끼리 비교하고 있었습니다. 검사를 XML 파서로 바꾸고 비교 기준을 원본 렌더로 옮기자 미리보기의 열 폭 누락과 변환기의 쪽 여백 두 배 버그가 드러났고 테스트 문서의 표와 칸 33개 중 31개가 원본과 같은 좌표·크기로 돌아왔습니다.",
    date: "2026.08.13.",
    tags: [
      "HWPX",
      "검증",
      "디버깅"
    ],
    category: "dev",
    tone: "blue",
    mark: "FM",
    readTime: "8 min read",
    lead: "Docloom은 한글(.hwp, .hwpx) 양식에 자료를 채워 넣어 주는 도구입니다. 양식이 깨지면 쓸 이유가 없는 도구라, 채운 결과의 표 폭과 서식을 원본과 자동으로 대조하는 검사를 돌리고 있었고 결과는 늘 일치였습니다. 그런데 그 검사는 처음부터 아무것도 세지 않고 있었습니다.",
    sections: [
      {
        heading: "늘 통과하던 검사",
        body: [
          "Docloom의 흐름은 이렇습니다. .hwp 파일은 먼저 rhwp라는 WASM 라이브러리의 exportHwpx()로 .hwpx로 바꿉니다. .hwpx는 XML 묶음이라 다루기 쉽습니다. 그다음 표의 빈칸을 찾아 LLM이 만든 값을 채우고 다시 .hwpx로 씁니다. 사용자는 브라우저 미리보기로 결과를 보고 내려받습니다.",
          "채우는 과정에서 양식이 망가지지 않았는지 보려고 실문서 여섯 개를 한꺼번에 돌리는 배치 스크립트를 만들어 두었습니다. 문단 서식 수, 표 테두리 수, 셀 수와 함께 표 폭을 원본과 비교해서 출력하는 스크립트였고 표 폭 항목은 매번 일치였습니다.",
          "양식 도구에서는 화면에 보이는 표 크기가 무엇보다 중요해서 표 번호와 행, 칸 위치를 맞춰 하나하나 대조하는 검사를 새로 짜기로 했습니다. 그 전에 기존 검사가 실제로 무슨 값을 비교하고 있는지 찍어 봤습니다."
        ]
      },
      {
        heading: "빈 문자열과 빈 문자열은 같다",
        body: [
          "표 폭은 각 표의 hp:sz 요소에 들어 있습니다. 실제 XML은 이렇게 생겼습니다.",
          {
            type: "code",
            language: "xml",
            caption: "레포 테스트 픽스처에 있는 hp:sz. 속성이 width, widthRelTo, height, heightRelTo 순서로 붙는다.",
            code: "<hp:tbl rowCnt=\"4\" colCnt=\"4\"><hp:sz width=\"20000\" widthRelTo=\"ABSOLUTE\" height=\"4000\" heightRelTo=\"ABSOLUTE\"/>"
          },
          "배치 스크립트는 이 값을 정규식으로 뽑고 있었는데, 정규식이 기대한 속성 배치와 실제 순서가 달라서 여섯 문서의 원본에서도 결과물에서도 한 건도 매칭되지 않았습니다. 매칭이 없으면 표 폭 목록은 빈 문자열이 되고 원본의 빈 문자열과 결과물의 빈 문자열을 비교하면 언제나 같습니다. 검사는 실패하지 않았습니다. 아무것도 확인하지 않은 채 통과하고 있었을 뿐입니다.",
          "수정 자체는 간단했습니다. 정규식을 버리고 실제 XML 파서로 표 크기를 읽게 바꿨습니다. 파서는 속성 순서나 공백, 줄바꿈에 영향을 받지 않습니다. 이 일 전까지 저는 일치라는 결과만 봤지, 그 검사가 몇 개를 비교했는지는 한 번도 보지 않았습니다."
        ]
      },
      {
        heading: "제대로 세자 보인 것, 미리보기가 열 폭을 버리고 있었다",
        body: [
          "XML 기준으로 다시 세 보니, 적어도 변환본과 채운 파일 사이에서는 표 폭이 그대로였습니다. 그래서 이번에는 렌더된 화면의 DOM에서 표와 칸의 폭을 재는 검사를 따로 만들었고 여기서 첫 번째 문제가 나왔습니다. 같은 표의 칸 폭이 빈 양식에서는 74px과 13px이었는데, 값을 채운 뒤에는 44px과 523px이 됐습니다. 파일은 그대로인데 화면에서만 표가 내용에 따라 늘었다 줄었다 하고 있었습니다.",
          "원인은 hwpx 미리보기의 renderTable이 칸 크기 정보인 hp:cellSz와 표 크기 hp:sz를 전혀 쓰지 않는 데 있었습니다. 열 폭을 정하지 않은 표는 브라우저가 내용을 보고 자동으로 배치하니, 빈칸은 쪼그라들고 긴 값이 들어간 칸은 늘어납니다. docx 미리보기는 w:gridCol을 colgroup으로 옮기는 처리를 이미 하고 있었고 hwpx에만 빠져 있었습니다.",
          "hwpx에는 docx의 w:tblGrid처럼 열 폭을 따로 정의하는 부분이 없어서 칸에서 거꾸로 구해야 했습니다. 병합되지 않은 칸으로 그 열의 폭을 정하는 것만으로는 부족했습니다. 한국 양식은 병합이 많아서 실측한 표에서는 이 방법으로 16열 중 14열의 폭을 정하지 못했습니다. 그래서 병합 칸에 걸친 열 중 하나만 모르면 칸 폭에서 아는 열을 빼서 구하는 단계를 반복하고 그래도 남으면 균등 분배했습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "preview/hwpxRender.ts의 hwpxColWidths에서 역산 단계만 남긴 코드.",
            code: "// 병합 칸에서 역산: 걸친 열 중 하나만 모르면 (칸 폭 - 아는 열들의 합)으로 확정. 반복.\nfor (let pass = 0; pass < colCnt; pass++) {\n  let changed = false;\n  for (const s of spans) {\n    const u = unknown(s);\n    if (u.length !== 1) continue;\n    const rest = s.width - known(s);\n    if (rest > 0) { w[u[0]!] = rest; changed = true; }\n  }\n  if (!changed) break;\n}"
          },
          "구한 열 폭은 colgroup의 퍼센트로 넣고 table-layout:fixed를 걸었습니다. 퍼센트만으로는 비율만 맞고 표 전체 폭은 여전히 브라우저가 정하기 때문에, hp:sz의 width를 px로 바꿔 표 폭도 고정했습니다. 균등 분배까지 거치고도 폭이 0인 열이 하나라도 남으면 colgroup을 붙이지 않습니다. 틀린 비율보다는 자동 배치가 낫다고 판단했습니다."
        ]
      },
      {
        heading: "기준을 원본으로 옮기자 보인 것, 쪽 여백이 두 배였다",
        body: [
          "미리보기를 고친 뒤에도 원본과 나란히 놓고 보면 표 크기와 위치, 자간이 여전히 달라 보였습니다. 이때 검사의 두 번째 구멍을 찾았습니다. 그동안 원본이라고 부르며 비교하던 파일은 진짜 원본 .hwp가 아니라 exportHwpx()로 변환을 마친 .hwpx였습니다. 채우기 전과 후를 비교하니 채우기 단계의 손상은 잡을 수 있지만 그보다 앞선 변환 단계에서 생긴 차이는 양쪽에 똑같이 들어 있어서 애초에 보일 수가 없었습니다.",
          "그래서 원본 .hwp와 변환본을 각각 rhwp로 렌더하고 렌더 트리의 좌표를 직접 비교했습니다. 글꼴, 글자 크기, 자간은 원본과 변환본이 같았습니다. 다른 건 쪽 여백 하나였습니다. 처음 확인한 테스트 문서에서 원본의 좌우 여백은 4252(HWPUNIT)인데 변환본 section0.xml에는 8504가 들어 있었습니다. 정확히 두 배입니다. 그 탓에 본문 폭이 680.3px에서 566.9px로 17% 좁아졌고 제목이 두 줄로 깨지고 줄바꿈과 표 위치가 전부 밀렸습니다. 한 쪽짜리 테스트 문서는 두 쪽이 되기도 했습니다.",
          "exportHwpx()는 외부 라이브러리 안의 코드라 직접 고치는 대신 변환 직후에 여백을 되돌리는 후처리를 넣었습니다. 원본 렌더 트리의 Page와 Body 상자를 보면 진짜 여백을 알 수 있으니, 그 값을 HWPUNIT으로 바꿔 hp:margin에 다시 씁니다. 머리말 영역이 원본 위 여백보다 크면 본문이 그만큼 밀리기 때문에 머리말과 꼬리말도 같이 줄입니다.",
          {
            type: "code",
            language: "typescript",
            caption: "compose/hwpRhwp.ts의 fixPageMargins. 핵심만 줄인 코드.",
            code: "export function hwpToHwpxClean(bytes: Uint8Array, HwpDocument: HwpDocCtor): Uint8Array {\n  const doc = new HwpDocument(bytes);\n  return fixPageMargins(postProcessHwpx(doc.exportHwpx(), []), doc);\n}\n\nfunction fixPageMargins(bytes: Uint8Array, doc: RhwpDoc): Uint8Array {\n  // 원본 렌더 트리에서 쪽 상자와 본문 상자를 찾는다(px).\n  const page = find(tree, \"Page\"), body = find(tree, \"Body\");\n  const HU = 7200 / 96; // HWPUNIT은 1/7200인치, 렌더 좌표는 96dpi px\n  const topArea = Math.round(body.y * HU);\n  const bottomArea = Math.round((page.h - body.y - body.h) * HU);\n  const want = {\n    left: Math.round(body.x * HU),\n    right: Math.round((page.w - body.x - body.w) * HU),\n    header: Math.min(at(\"header\"), topArea),\n    footer: Math.min(at(\"footer\"), bottomArea),\n    top: Math.max(0, topArea - Math.min(at(\"header\"), topArea)),\n    bottom: Math.max(0, bottomArea - Math.min(at(\"footer\"), bottomArea)),\n  };\n  // section0.xml의 <hp:margin .../> 속성을 want 값으로 바꿔 쓴다.\n}"
          },
          "여백을 고치자 렌더 비교에 쓴 테스트 문서 다섯 개(앞의 배치 여섯 개와 일부만 겹치는 묶음) 모두 본문 상자가 원본과 같아졌고 제목도 한 줄로 돌아왔습니다."
        ]
      },
      {
        heading: "결과와 바꾼 습관",
        body: [
          "여백 다음에도 같은 방식으로 원본 렌더와 좌표를 맞춰 가며 빈 줄 높이가 눌리던 문제, 되살린 표의 위치와 칸 여백 문제를 차례로 고쳤습니다. 마지막 커밋에서 표 뒤 빈 문단의 높이를 원본과 맞추자, 직전까지 15.1px 어긋나던 글자 줄이 전부 원본과 y 차이 0px이 됐습니다. 그날 오후 커밋 8건을 거친 뒤, 테스트 문서 A의 표와 칸 33개 중 31개가 원본과 좌표·크기까지 같아졌습니다. 작업을 시작할 때는 0개였습니다. 남은 2개는 문서 전체를 감싼 테두리 상자의 높이 차이(-31.3px)로, 하단 문단 간격에서 오는 별개 문제라 따로 남겨 두었습니다.",
          "이날 검사 도구 자체에서 구멍을 두 개 찾았습니다. 하나는 비교할 값을 하나도 못 읽고 빈 값끼리 비교한 것이고 다른 하나는 원본이 아닌 중간 산출물을 기준으로 삼은 것입니다. 둘 다 결과는 일치로 나왔습니다. 그래서 검사 결과를 믿기 전에 그 검사가 실제로 무언가를 세고 있는지, 그리고 비교 기준이 파이프라인 맨 앞의 원본인지부터 확인하게 됐습니다. 중간 산출물을 원본으로 놓으면 그보다 앞 단계에서 생긴 차이는 끝까지 보이지 않습니다."
        ]
      }
    ]
  },
  {
    slug: "phaser-goblin-invisible-sprite-frames",
    number: "12",
    title: "돌진하려는 고블린이 투명해지던 문제, 프레임 번호를 JSON 순서로 셌던 탓이었다",
    excerpt: "Phaser 게임에 적 스프라이트를 붙였더니 고블린이 돌진 직전과 돌진 중에 사라져 보였습니다. aseprite JSON의 프레임 순서를 그리드 번호로 착각해 빈 칸을 재생한 것이 원인이었습니다. 그리드 번호를 좌표에서 역산하고, 크기는 setScale과 setOffset으로, 예고 색은 setTintFill로 바꿔 해결했습니다.",
    date: "2026.08.08.",
    tags: [
      "Phaser",
      "스프라이트",
      "디버깅"
    ],
    category: "dev",
    tone: "green",
    mark: "GB",
    readTime: "8 min read",
    lead: "게임잼 사전과제로 만들던 2D 액션 게임에 처음으로 적 스프라이트를 붙인 날, 문제가 한꺼번에 세 개 나왔습니다. 고블린은 너무 작고 공중에 떠 있었고 돌진하려는 순간 투명해졌으며 돌진을 알리는 노란 예고 색도 보이지 않았습니다. 원인은 셋 다 달랐지만, 시트의 그림이 제가 생각한 모양과 달랐다는 점은 같았습니다.",
    sections: [
      {
        heading: "증상, 고블린이 작고 떠 있고 사라진다",
        body: [
          "적은 두 종류입니다. 근접형 고블린은 플레이어를 쫓다가 일정 거리 안에 들어오면 멈춰서 예고를 하고 그다음 빠르게 돌진합니다. 원거리형 벌은 거리를 유지하며 침을 쏩니다. 그때까지는 둘 다 단색 사각형 플레이스홀더였고 이날 받은 스프라이트 시트로 교체하는 작업을 했습니다.",
          "시트는 64px 정사각 셀이 격자로 늘어선 PNG였고 aseprite에서 내보낸 JSON이 함께 있었습니다. Phaser의 load.spritesheet로 64px 그리드를 그대로 읽고 JSON의 태그 구간을 보고 idle, walk, attack 애니메이션의 시작 프레임을 정했습니다.",
          "화면에 띄워 보니 세 가지가 어긋났습니다. 고블린이 플레이어 옆에서 장난감처럼 작았고 발이 바닥에서 떠 있었습니다. 돌진 예고 동안 몸이 깜빡이다가 돌진 중에는 아예 사라졌습니다. 예고 동안 노랗게 칠해져야 할 몸도 그냥 검은색 그대로였습니다."
        ]
      },
      {
        heading: "크기, 셀을 늘리면 여백도 같이 늘어난다",
        body: [
          "처음에는 크기 값만 바꿨습니다. setDisplaySize에 처음 넣었던 40x52를 56x68로 키웠습니다. 커지긴 했지만 여전히 작았고 떠 있는 것도 그대로였습니다.",
          "셀을 열어 보고 이유를 알았습니다. 64px 셀 안에서 고블린 그림이 차지하는 영역은 가로로 대략 x22~43, 세로로는 발끝이 y44 근처에 있었습니다. 그림이 셀 폭의 3분의 1 정도밖에 안 되고 아래쪽에는 20px 가까운 빈 여백이 있습니다. setDisplaySize는 이 셀 전체를 지정한 크기에 맞춰 늘립니다. 그래서 56x68로 키워도 실제 그림은 20px 남짓이었고 셀 하단의 여백 때문에 발이 바닥보다 위에 놓였습니다.",
          "접근을 바꿨습니다. 셀 크기가 아니라 그림을 기준으로 배율을 정하고 물리 히트박스는 그림의 발끝에 맞춰 따로 잡았습니다. 시트마다 배율과 그림 기준점(가로 중심, 발끝 y)을 넘기도록 spawnBody에 인자를 하나 추가했습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "BaseEnemy.spawnBody의 시트 배치 부분. 글로우 처리 등은 뺐다.",
            code: "// 고블린: SHEET = { scale: 3.2, anchorX: 32.5, anchorY: 44 }\nif (sheet) {\n  body.setScale(sheet.scale);\n  // width/height는 월드 크기, setSize는 원본 텍스처 px 기준이라 배율로 나눈다.\n  const sizeW = width / sheet.scale;\n  const sizeH = height / sheet.scale;\n  body.setSize(sizeW, sizeH);\n  // 히트박스 아래 변을 발끝(anchorY)에, 가로 중심을 그림 중심(anchorX)에 맞춘다.\n  body.setOffset(sheet.anchorX - sizeW / 2, sheet.anchorY - sizeH);\n} else {\n  body.setDisplaySize(width, height);\n}"
          },
          "헷갈리기 쉬운 건 setSize와 setOffset의 단위입니다. 여기서 body는 enemyBodies 그룹이 만든 Arcade Physics 스프라이트이고, 두 메서드는 물리 바디의 크기와 위치를 정합니다. 둘 다 배율이 적용되기 전 원본 텍스처의 픽셀로 계산되기 때문에, 화면에서 원하는 히트박스 크기(고블린은 42x48)를 배율로 나눠서 넘겨야 합니다. 이렇게 바꾸고 나서야 크기와 접지가 함께 맞았습니다."
        ]
      },
      {
        heading: "투명, JSON의 순서와 그리드 번호는 다르다",
        body: [
          "크기를 맞추고 나니 투명해지는 문제가 더 잘 보였습니다. 고블린이 쫓아오다 멈추고 예고를 시작하면 몸이 깜빡이고 돌진에 들어가면 그대로 사라졌다가 돌진이 끝나면 다시 나타났습니다. 애니메이션 시작 번호는 JSON의 태그 구간에서 가져온 idle 36, walk 44, attack 68이었습니다.",
          "Phaser의 generateFrameNumbers는 그리드를 왼쪽 위부터 오른쪽으로, 줄이 끝나면 다음 줄로 넘어가며 번호를 매깁니다. 고블린 시트는 가로 1024px, 16열입니다. 반면 이 시트는 태그마다 새 줄에서 시작하고 프레임이 모자란 줄의 끝은 빈 칸으로 남아 있었습니다. JSON은 빈 칸을 건너뛰고 실제 프레임만 0, 1, 2… 순서로 나열하니까, JSON의 몇 번째 프레임인지와 그리드의 몇 번째 칸인지가 줄이 바뀔 때마다 조금씩 어긋납니다.",
          "이 글을 쓰면서 당시 번호대로 시트를 64px 칸으로 잘라, Pillow의 getbbox()로 칸마다 불투명 픽셀이 있는지 찍어 봤습니다. walk로 쓰던 44~51번 칸은 앞의 네 칸이 비어 있었고 attack으로 쓰던 68~75번 칸은 뒤의 네 칸이 비어 있었습니다. 예고 중에는 애니메이션을 바꾸지 않아 walk가 계속 돌았으니 절반은 빈 칸이 나와 깜빡였고 attack은 loop: false로 등록한 애니메이션이라 돌진하는 동안 마지막 빈 칸에 멈춰 있었습니다. 증상과 정확히 맞아떨어집니다.",
          "그래서 JSON에 있는 각 프레임의 x·y 좌표로 그리드 번호를 계산했습니다. 번호는 (y / 64) × 16 + (x / 64)입니다. 이렇게 다시 구한 시작 번호는 idle 64, walk 80, attack 128이었습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "types/combat.ts의 ENEMY_ANIM. 고블린 줄만 고쳤다.",
            code: "/**\n * 고블린 시트는 태그마다 새 행에서 시작하고 행 끝은 빈 칸이다.\n * 그리드 번호는 aseprite JSON의 frame x·y에서 역산했다.\n */\nchaserIdle: { key: TEXTURE.chaser, start: 64, frames: 8, fps: 8, loop: true },\nchaserWalk: { key: TEXTURE.chaser, start: 80, frames: 8, fps: 10, loop: true },\nchaserAttack: { key: TEXTURE.chaser, start: 128, frames: 8, fps: 14, loop: false },"
          },
          "벌 시트는 18열에 동작마다 한 줄씩 깔끔하게 들어 있어서 줄 번호 × 18로 계산한 값이 그대로 맞았습니다. 그래서 문제가 고블린에서만 나왔고 처음에는 시트 자체가 잘못된 줄 알았습니다."
        ]
      },
      {
        heading: "예고 색, 검은색에는 무엇을 곱해도 검은색이다",
        body: [
          "마지막 문제는 예고 색이었습니다. 예고 색은 플레이스홀더 시절부터 setTint(0xffb547)로 입히고 있었습니다. 스프라이트로 바꾸고 나니 예고 중에도 몸 색이 그대로였습니다.",
          "Phaser의 setTint는 텍스처의 색에 틴트 색을 곱합니다. 곱한 결과는 원래 색에 따라 달라지는데, 새 적 스프라이트는 검은 실루엣입니다. RGB가 0인 픽셀에 무엇을 곱해도 0이라 예고 색이 나올 수가 없었습니다.",
          "setTintFill은 곱하지 않고 텍스처의 색을 틴트 색으로 덮어씁니다. 투명도는 그대로 두기 때문에 실루엣 모양을 유지한 채 통째로 노랗게 칠해집니다. 바꾼 곳은 두 군데입니다. 하나는 아래의 상태 색 함수이고, 다른 하나는 피격 번쩍임이 HIT_FLASH_MS 뒤에 끝날 때 예고 중이었다면 예고 색을 다시 입히는 부분입니다. 이쪽을 setTint로 남겨 두면 예고 중에 한 대 맞았을 때 번쩍임이 끝난 뒤 예고 색이 다시 보이지 않습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "BaseEnemy.setStateTint. 바뀐 줄은 마지막 한 줄이다.",
            code: "/**\n * setTint(곱연산)는 검은 실루엣 스프라이트에선 아무 변화가 없다.\n * 실루엣을 통째로 칠하는 setTintFill을 써야 예고가 보인다.\n */\nprotected setStateTint(color: number | null): void {\n  this.stateTint = color;\n  if (!this.sprite) return;\n  if (color === null) this.sprite.clearTint();\n  else this.sprite.setTintFill(color);\n}"
          },
          "같은 이유로 검은 실루엣이 어두운 배경에 묻히는 문제도 있어서 WebGL 렌더러일 때는 적에게 붉은 글로우(postFX.addGlow)를 둘렀습니다."
        ]
      },
      {
        heading: "확인하고 남긴 것",
        body: [
          "세 가지를 고친 뒤 전투방에서 고블린을 다시 불렀습니다. 플레이어와 비슷한 덩치로 바닥에 서서 쫓아오고 멈춰서 노랗게 빛나며 예고한 다음, 몸이 보이는 채로 돌진했습니다. 크기와 접지는 커밋 06b441e, 프레임 번호와 틴트는 커밋 1ffefcf에서 고쳤습니다.",
          "세 문제 모두 셀 안의 그림을 직접 열어 보기 전까지는 원인이 보이지 않았습니다. 여백이 얼마나 되는지, 빈 칸이 어디 있는지, 그림이 무슨 색인지는 코드에 적혀 있지 않습니다. 그 뒤로는 시트를 받으면 코드에 넣기 전에 칸마다 그림 영역을 먼저 찍어 보고 프레임 번호나 그림 기준점처럼 시트에서 읽어 온 숫자에는 어디서 어떻게 구했는지 주석을 남깁니다. 위 코드의 주석들이 그렇게 남은 것입니다.",
          {
            type: "link",
            href: "https://nullstage.github.io/null/",
            label: "게임 플레이하기"
          },
          {
            type: "link",
            href: "https://github.com/nullstage/null",
            label: "GitHub 저장소"
          }
        ]
      }
    ]
  },
  {
    slug: "boss-scale-jump-normalization",
    number: "11",
    title: "보스가 웅크릴 때마다 커지던 버그, 원인은 예전에 넣은 보정 코드였다",
    excerpt: "2D 액션 게임의 보스가 공격 중 몸을 웅크리는 프레임에서만 커졌다가 돌아왔습니다. 스프라이트 시트를 의심해 프레임 높이를 전부 다시 쟀지만 옛 표와 1~3픽셀 차이뿐이었고, 원인은 예전에 들쭉날쭉한 원화를 덮으려고 넣은 프레임별 배율 보정이었습니다. 원화가 고쳐진 뒤에도 남아 웅크린 자세까지 키우던 그 보정을 지우기까지의 기록입니다.",
    date: "2026.08.10.",
    tags: [
      "Phaser",
      "디버깅",
      "게임개발"
    ],
    category: "dev",
    tone: "mono",
    mark: "BS",
    readTime: "10 min read",
    lead: "게임잼 사전과제로 팀과 2D 액션 로그라이크를 만들고 있습니다. 이 게임에는 플레이어보다 다섯 배쯤 큰 보스가 하나 있는데, 어느 날부터 공격 모션 중 특정 순간에만 몸이 1.5배쯤 부풀어 보였다가 다음 프레임에 아무 일 없었다는 듯 돌아오기 시작했습니다. 팀원이 며칠째 스프라이트 시트를 다듬던 중이라 처음엔 당연히 그림 문제라고 생각했습니다. 시트를 다시 정렬해 교체했는데도 증상이 남아서 그제야 코드를 봤고, 원인은 예전에 바로 그 그림 문제를 덮으려고 제가 넣은 보정 코드였습니다.",
    sections: [
      {
        heading: "증상, 웅크리는 순간에만 커진다",
        body: [
          "제보는 이랬습니다. \"공격할 때 가끔 보스 크기가 커지고 다시 작아지던데, 스프라이트는 문제 없거든? 문제가 뭘까.\" 어떤 공격에서는 멀쩡하고 어떤 공격에서는 순간적으로 거대해지니 팀원에게는 무작위로 보였을 겁니다.",
          "게임을 직접 돌리며 조건을 좁혀 보니 규칙이 있었습니다. 보스가 서 있거나 걸을 때는 아무 문제가 없습니다. 내려찍기의 착지 순간이나 돌진 준비 자세처럼 몸을 낮게 웅크리는 프레임에서만 보스가 커졌고, 그 프레임이 지나가면 곧바로 원래 크기로 돌아왔습니다. 무작위가 아니라 특정 프레임에서 매번 재현되는 버그였습니다.",
          "이런 버그는 보통 에셋부터 의심합니다. 보스 스프라이트는 상태별로 시트가 12장쯤 되는데, 셀 규격은 463x409로 같아도 안에 그려진 그림 크기는 제각각입니다. 며칠 전까지도 프레임마다 원화 크기가 들쭉날쭉해서 포즈가 바뀔 때 덩치가 널뛰는 문제가 있었고, 시트를 다시 뽑고 정렬하는 작업을 반복하던 중이었습니다. 그래서 이번에도 시트 몇 장을 다시 정렬해 교체했지만 증상은 그대로였습니다."
        ]
      },
      {
        heading: "실측표가 낡았다는 가설",
        body: [
          "이 게임 코드에는 프레임별 그림 높이 실측표가 있었습니다. 시트의 프레임마다 불투명 픽셀의 높이를 재서 코드에 박아 둔 표입니다(이 표가 왜 있는지는 뒤에서 설명합니다). 시트를 교체했으니 이 표가 낡았을 거라는 게 두 번째 가설이었습니다. 표에는 옛 그림의 실측값이 들어 있는데 그림은 바뀌었으니, 어긋난 만큼 보정이 틀어져 크기가 튄다는 시나리오입니다.",
          "검증은 어렵지 않았습니다. Python과 Pillow로 현재 시트 10장을 열어 프레임별 불투명 픽셀 높이를 전부 다시 쟀습니다. 30줄짜리 스크립트면 충분했습니다.",
          "새로 잰 값은 옛 표와 프레임당 1에서 3픽셀밖에 차이 나지 않았습니다. 342가 341이 되는 정도의 오차로는 눈에 보이는 크기 튐을 설명할 수 없습니다. 팀원이 시트를 재정렬하면서도 그림 크기 자체는 거의 그대로 둔 셈입니다. 표가 원인이 아니라면 남은 건 그 표를 사용하는 코드였습니다.",
          {
            type: "code",
            language: "text",
            caption: "재측정 결과. 옛 표와 거의 같다. 표가 낡아서가 아니었다.",
            code: "bossIdle:          [341, 341, 341, 342, 341]   // 표: [342, 342, 342, 342, 342]\nbossExecutionSlam: [269, 332, 382, 283, 288, 209, 125, 265]\n                   // 표: [269, 333, 383, 285, 289, 211, 126, 266]\nbossDashAttack:    [157, 153, 138, 191, 188, 177]\n                   // 표: [158, 154, 139, 193, 189, 178]"
          },
          "재측정이 헛수고는 아니었습니다. \"표가 낡았다\"는 가설을 수치로 기각한 덕분에 에셋 쪽은 더 의심하지 않고 바로 코드를 볼 수 있었습니다."
        ]
      },
      {
        heading: "원인, 매 프레임 키를 똑같이 맞추는 정규화",
        body: [
          "표를 쓰는 코드는 syncSpriteScale이라는 메서드였고, 게임 루프의 update에서 매 프레임 호출되고 있었습니다. 지금 재생 중인 애니메이션 프레임의 그림 높이를 표에서 찾고, 기준 높이인 idle의 342픽셀을 그 값으로 나눈 배율을 스프라이트 전체에 곱합니다. 어떤 프레임이든 그림 높이가 idle과 똑같아 보이도록 늘리거나 줄이는 코드입니다.",
          "아래는 내려찍기 시트에 프레임별 그림 높이를 표시한 그림입니다. 여섯 번째와 일곱 번째 프레임은 보스가 검을 땅에 내리꽂으며 몸을 바닥까지 낮춘 자세라 그림 높이가 209픽셀, 125픽셀까지 내려갑니다.",
          {
            type: "image",
            src: "/blog/boss-slam-heights.png",
            alt: "보스 내려찍기 스프라이트 시트. 프레임마다 그림 높이가 표시되어 있고, 웅크린 프레임은 125픽셀로 낮다",
            caption: "내려찍기 시트의 프레임별 그림 높이. 착지 프레임(빨간 표시)은 웅크린 자세라 125픽셀밖에 안 된다."
          },
          "정규화 코드는 125픽셀짜리 프레임을 그림이 작게 그려진 프레임으로 봅니다. 그래서 342를 125로 나눈 약 2.7배로 확대해 키를 맞춥니다. 실제로는 보스가 작아진 게 아니라 웅크려서 키가 낮아졌을 뿐인데요. setScale에 값 하나만 넘기니 가로와 세로가 함께 약 2.7배 커졌고, 다음 프레임에서 그림 높이가 돌아오면 배율도 따라 돌아왔습니다. \"공격할 때 가끔 커졌다 작아진다\"는 제보의 정체가 이것이었습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "문제의 정규화. 웅크린 자세 125픽셀을 idle 키 342픽셀로 늘려버린다.",
            code: "// update()에서 매 프레임 호출되던 코드\nprivate syncSpriteScale(sprite: Phaser.Physics.Arcade.Sprite): void {\n  const heights = BOSS_FRAME_ART_HEIGHTS[sprite.texture.key];\n  const artHeight = heights?.[Number(sprite.frame.name)];\n  // 슬램 착지 프레임: 342 / 125 = 약 2.7배 확대. \"갑자기 커졌다\"의 정체.\n  const nextScale = BOSS_SPRITE_SCALE * (artHeight ? BOSS_ART_HEIGHT / artHeight : 1);\n  sprite.setScale(nextScale);\n  // 이하 충돌 박스 역보정, 접지 스냅...\n}"
          }
        ]
      },
      {
        heading: "이 코드는 왜 존재했나",
        body: [
          "이 보정을 넣은 건 저였습니다. 예전 스프라이트 시트는 같은 자세인데도 프레임마다 그림 크기가 달랐습니다. AI로 생성한 시트라 프레임 간 일관성이 부족했고, 포즈가 바뀔 때마다 보스 덩치가 널뛰었습니다. 마감이 코앞이라 그림을 전부 다시 그릴 여유가 없어서 코드에서 그림 높이 기준으로 배율을 맞춰 증상을 덮었습니다. 그때는 이 보정이 실제로 문제를 해결해 줬고, 꽤 뿌듯해했던 기억도 납니다.",
          "그런데 이번에 팀원이 시트를 프레임 간 일관되게 다시 정렬했습니다. 원화가 고쳐지자 들쭉날쭉한 원화를 코드로 펴 주던 보정은 그림을 왜곡하는 코드가 됐습니다. 일관된 원화에서는 프레임마다 높이가 다른 것이 웅크림, 도약, 착지 같은 동작의 표현입니다. 보정은 그 차이를 오류로 보고 지우고 있었습니다.",
          "그래서 수정은 삭제였습니다. 정규화 메서드와 실측표를 통째로 지우고 고정 배율 하나만 남겼습니다. 44줄이 사라졌고, 정규화 안에 얹혀 있던 유휴 숨쉬기 오프셋과 접지 스냅만 update로 옮겼습니다. 빌드해서 배포한 뒤 내려찍기와 돌진을 다시 확인하니 공격 중에 갑자기 커지는 현상이 사라졌습니다."
        ]
      },
      {
        heading: "배운 것, 보정 코드는 원인과 함께 지운다",
        body: [
          "데이터의 결함을 코드로 덮었다면 데이터가 고쳐질 때 그 코드도 함께 치워야 합니다. 보정 코드는 결함이 있다는 전제로 짠 코드라서, 전제가 사라지면 그 자체가 결함이 됩니다. 이번에도 시트를 재정렬한 커밋과 보정을 지우는 커밋이 같이 갔어야 했는데, 시트만 갈아 끼우고 보정이 있다는 걸 잊는 바람에 디버깅에 반나절을 더 썼습니다. 임시방편을 넣을 때 \"이건 원인이 고쳐지면 지워야 한다\"는 주석 한 줄만 남겨 뒀어도 달랐을 겁니다.",
          "\"가끔\"이라는 제보도 그대로 받아들이지 않는 편이 좋았습니다. 팀원에게는 무작위로 보였지만 재현 조건을 좁혀 보니 그림 높이가 낮은 프레임이라는 분명한 규칙이 있었습니다. 무작위처럼 보이는 버그일수록 코드를 먼저 뒤지기보다 어떤 순간에 터지는지부터 좁히는 쪽이 결과적으로 빨랐습니다.",
          "이 보스전은 아래 링크에서 직접 해 볼 수 있습니다. 이제는 내려찍기를 해도 보스가 부풀지 않습니다.",
          {
            type: "link",
            href: "https://nullstage.github.io/null/",
            label: "게임 플레이하기"
          },
          {
            type: "link",
            href: "https://github.com/nullstage/null",
            label: "GitHub 저장소"
          }
        ]
      }
    ]
  },
  {
    slug: "coordinate-origins-boss-scale",
    number: "10",
    title: "보스를 2배로 키웠더니 좌표가 줄줄이 어긋났다",
    excerpt: "보스 스프라이트 배율을 2배로 올리자 공격 판정이 빗나가고, 등장 이펙트가 공중에 뜨고, 안내 프롬프트가 머리 위 한참 높이에 걸렸습니다. 카메라가 확대되면 미니맵이 화면 밖으로 밀려나기도 했습니다. 서로 다른 버그처럼 보였지만, 좌표를 주고받을 때 그 좌표가 셀 중심인지 바닥인지 화면 기준인지 확인하지 않았다는 점은 같았습니다. 다섯 공격 패턴이 공유하는 기준점을 만들고 좌표의 기준을 이름과 주석에 남기기까지의 기록입니다.",
    date: "2026.08.10.",
    tags: [
      "Phaser",
      "좌표계",
      "게임개발"
    ],
    category: "dev",
    tone: "green",
    mark: "AX",
    readTime: "11 min read",
    lead: "보스가 작아 보인다는 피드백을 받고 스프라이트 배율을 2배로 올렸습니다. 상수 하나를 바꿨을 뿐인데 그 뒤로 서로 관련 없어 보이는 버그가 줄줄이 나왔습니다. 보스 공격이 바닥에 선 플레이어를 못 맞혔고, 실체화 이펙트는 공중에서 재생됐고, 상호작용 안내 프롬프트는 보스 머리보다 한참 위에 걸렸습니다. 가만히 서 있으면 카메라가 확대되는 연출에서는 미니맵이 화면 밖으로 밀려났습니다. 하나씩 고치고 보니 원인은 같았습니다. 좌표를 주고받는 양쪽이 그 좌표의 기준점을 서로 다르게 가정하고 있었습니다.",
    sections: [
      {
        heading: "sprite.y는 어디를 가리키는가",
        body: [
          "Phaser에서 스프라이트의 y는 원점을 따로 바꾸지 않으면 프레임 셀의 중심입니다. 여기서 셀과 그림을 구분해야 합니다. 셀은 스프라이트 시트를 등분한 463x409짜리 칸이고, 그림은 그 안에 실제로 그려진 보스입니다. 우리 보스 시트는 그림이 셀 아래쪽에 몰려 있어서, 보스를 바닥에 세우면 sprite.y는 대략 보스의 가슴 높이에 옵니다.",
          "아래는 보스 등장 시트에 셀 경계선을 그린 그림입니다. 그림 위쪽에 투명한 여백이 꽤 큽니다. 뒤에 나오는 버그 여러 개가 이 여백과 얽혀 있습니다.",
          {
            type: "image",
            src: "/blog/boss-spawn-grid.png",
            alt: "보스 등장 스프라이트 시트에 셀 경계선을 그린 모습. 그림이 셀 아래쪽에 몰려 있고 위는 여백이다",
            caption: "보스 등장 시트와 셀 경계선. 그림이 셀 하단에 정렬되어 있어 위쪽은 전부 투명한 여백이다."
          },
          "1배 스케일에서는 셀 중심과 그림의 실제 중심이 어긋나 봐야 수십 픽셀이라 대충 맞아 보였습니다. 2배로 키우자 어긋남도 함께 2배가 됐습니다. 그런데 보스의 공격 판정은 전부 sprite.y 기준으로 생성되고 있었습니다. 검격 히트박스도, 탄막의 총구도 가슴 높이에서 나갔습니다. 바닥에 선 플레이어는 그보다 한참 아래에 있으니 히트박스가 머리 위로 지나가 명중하지 않았습니다. 화면에서는 \"보스 공격이 안 맞는다\"로 보였지만 실제로는 공격 기준점이 위로 올라가 있었습니다.",
          "패턴마다 오프셋을 손보는 방법도 있었지만, 그러면 다음에 스케일이 바뀔 때 다섯 군데를 또 고쳐야 합니다. 대신 바닥에서 얼마 위라는 단일 기준점 attackY를 만들고, 검격·탄막·사슬·돌진·휘두르기 다섯 패턴이 모두 이 값만 보게 했습니다. 스케일이 다시 바뀌어도 고칠 곳은 attackY 하나입니다.",
          {
            type: "code",
            language: "typescript",
            caption: "해결. 모든 패턴이 공유하는 단일 기준점을 만들었다.",
            code: "// 스프라이트 원점(셀 중심) 대신, 바닥 기준의 공격 높이 하나를 정의\nprivate get attackY(): number {\n  return this.arena.bounds.floorY - 60;\n}\n\n// 검격, 탄막, 사슬, 돌진, 휘두르기 다섯 패턴이 전부 이 값을 쓴다\nthis.spawnHitbox(hitX, this.attackY, reach, SLASH.height, SLASH.activeMs);"
          }
        ]
      },
      {
        heading: "bottom-anchor 이펙트에 중심 좌표를 넘기면",
        body: [
          "보스 등장 연출에는 그림자 덩어리에서 본체가 솟아오르는 실체화 이펙트가 있습니다. 이 이펙트가 바닥에서 260픽셀쯤 위 허공에서 재생되고 있었습니다. 땅에서 솟아야 할 게 공중에서 솟고 있었던 겁니다.",
          "이펙트 스프라이트는 setOrigin(0.5, 0.98)처럼 원점을 프레임 아래쪽 끝 가까이에 둔 bottom-anchor 방식이었습니다. y 인자로 바닥선을 받아 거기서부터 위로 솟아오르게 만든 함수입니다. 그런데 호출부가 넘긴 값은 바닥선이 아니라 보스의 sprite.y, 곧 앞에서 본 가슴 높이였습니다. 함수는 받은 y를 바닥으로 삼으니 이펙트 전체가 가슴 높이 위에 세워졌습니다. 같은 시트의 다른 이펙트인 페이즈 오오라와 지면 가시는 floorY를 제대로 넘기고 있어서 멀쩡했고, 실체화 하나만 어긋나 있었습니다.",
          "수정은 인자를 floorY - 6으로 바꾸는 한 줄이었습니다. 다만 이 버그를 겪고 나서야 함수 시그니처의 y: number가 아무것도 보장해 주지 않는다는 걸 알았습니다. 이 y가 중심 기준인지 바닥 기준인지는 타입에 없고, 있어야 할 주석에도 없었습니다. 그래서 호출부에 \"이펙트는 바닥 원점이라 y에 바닥선을 줘야 한다\"는 주석을 남겼습니다."
        ]
      },
      {
        heading: "셀의 여백이 프롬프트를 하늘에 걸었다",
        body: [
          "보스는 처음에 그림자 상태로 서 있고, 플레이어가 다가가 상호작용해야 깨어납니다. 이 상호작용 안내 프롬프트가 보스 머리 위가 아니라 140픽셀쯤 더 올라간 허공에 떠 있었습니다.",
          "프롬프트 위치는 boss.y - displayHeight / 2 - 20, 그러니까 스프라이트 위 끝에서 20픽셀 위로 잡혀 있었습니다. 식만 보면 맞아 보이지만 displayHeight는 그림이 아니라 셀의 표시 높이입니다. 앞의 그림처럼 셀 409픽셀 가운데 그림은 아래쪽 340픽셀 정도이고 위는 빈 여백인데, 2배 스케일이 되면서 그 여백도 2배가 됐습니다. 그만큼 프롬프트가 보스 머리에서 멀어졌습니다.",
          "고칠 방법은 두 가지였습니다. 그림의 실제 상단을 표로 관리하거나, 물리 바디의 상단인 body.top을 빌리는 것입니다. 표는 시트가 바뀔 때마다 갱신해야 하고, 11편에서 다룬 실측표 일을 생각하면 표를 더 만들고 싶지 않았습니다. 물리 바디는 이미 그림 실측에 맞춰 잡아 두었고 히트박스를 정렬하면서 검증한 값이라 추가로 들 비용이 없었습니다. 그래서 body.top - 20으로 바꿨습니다. 이 프롬프트는 나중에 팀원 의견에 따라 보스가 아니라 플레이어 머리 위를 따라다니는 방식으로 바뀌었지만, 셀 크기와 그림 크기가 다르다는 점은 그대로 남았습니다.",
          "같은 이유로 플레이어 스프라이트도 프레임 안 발끝 위치를 footY라는 상수로 관리하고, 시트를 교체할 때마다 발끝이 이 선에 닿는지 확인합니다.",
          {
            type: "image",
            src: "/blog/player-foot-line.png",
            alt: "플레이어 스프라이트 시트의 idle과 run 행에 발끝 기준선을 그린 모습",
            caption: "플레이어 시트 검수 장면. 초록 선이 footY 기준선이고, 모든 프레임의 발끝이 이 선에 닿아야 한다."
          }
        ]
      },
      {
        heading: "카메라 줌은 scrollFactor 0도 봐주지 않는다",
        body: [
          "마지막은 UI였습니다. 이 게임은 플레이어가 가만히 서 있으면 카메라가 천천히 확대되는데, 확대가 걸리면 화면 우상단의 미니맵과 좌하단의 디버그 좌표 표시가 화면 밖으로 밀려났습니다. 둘 다 setScrollFactor(0)을 걸어 둔 화면 고정 UI였는데도요.",
          "Phaser의 scrollFactor 0은 카메라의 스크롤만 무시하게 해 주고, 줌은 그대로 적용됩니다. 줌은 화면 중앙을 기준으로 장면 전체를 확대하므로 중앙에서 먼 구석의 UI일수록 바깥으로 밀려나 잘립니다. 화면 좌표 x에 있는 scrollFactor 0 오브젝트는 줌 z에서 center + (x - center) * z 위치에 그려집니다. 줌의 중심이 화면 중앙이라는 전제에서 나온 식이고, 이 식을 거꾸로 풀면 위치를 고정하는 보정이 나옵니다.",
          {
            type: "code",
            language: "typescript",
            caption: "pinToViewport. 줌을 역보정해 화면 좌표에 고정한다.",
            code: "/** 카메라 줌을 역보정해 scrollFactor 0 오브젝트를 화면 좌표 (x, y)에 고정한다. */\nprivate pinToViewport(obj: Graphics | Text, x: number, y: number): void {\n  const cam = this.cameras.main;\n  const inv = 1 / cam.zoom;\n  obj.setScale(inv); // 커진 만큼 줄이고\n  obj.setPosition(   // 중앙 기준 거리도 1/zoom으로 되돌린다\n    cam.width / 2 + (x - cam.width / 2) * inv,\n    cam.height / 2 + (y - cam.height / 2) * inv,\n  );\n}"
          },
          "update에서 매 프레임 이 보정을 돌리면 줌이 트윈으로 부드럽게 변하는 중에도 미니맵과 좌표 표시가 제자리에 붙어 있습니다. UI 전용 카메라를 하나 더 만들어 게임 오브젝트를 무시하게 하는 정석적인 방법도 있습니다. 하지만 이 씬은 적, 투사체, 이펙트가 수시로 생겼다 사라져서 무시 목록을 관리하는 비용이 만만치 않았습니다. 고정할 UI가 두 개뿐이라 둘에 역보정을 거는 쪽이 훨씬 쌌습니다."
        ]
      },
      {
        heading: "정리, 좌표에는 항상 기준이 따라붙는다",
        body: [
          "네 버그 모두 좌표 값 자체는 멀쩡했고, 어긋난 건 해석이었습니다. sprite.y를 보스의 위치라고 부르는 순간 그게 셀 중심인지 발끝인지가 흐려집니다. 이펙트 함수의 y가 어느 기준인지는 시그니처만 봐서는 알 수 없습니다. displayHeight는 그림이 아니라 셀을 재고, scrollFactor 0은 줌까지 막아 주지 않습니다.",
          "이번 작업 뒤로 규칙을 하나 정했습니다. 좌표를 주고받는 함수를 만들거나 부를 때는 그 좌표의 기준을 이름이나 주석에 남깁니다. attackY처럼 기준이 이름에 들어간 값 하나가, 다섯 패턴에 흩어져 있던 오프셋 보정보다 훨씬 오래 살아남았습니다.",
          "문제의 보스전은 아래에서 플레이할 수 있습니다. 이제 공격이 맞고, 이펙트는 땅에서 솟고, 미니맵도 제자리에 있습니다.",
          {
            type: "link",
            href: "https://nullstage.github.io/null/",
            label: "게임 플레이하기"
          },
          {
            type: "link",
            href: "https://github.com/nullstage/null",
            label: "GitHub 저장소"
          }
        ]
      }
    ]
  },
  {
    slug: "gun-skills-static-hitbox",
    number: "09",
    title: "총 스킬이 앞으로 안 나가던 이유, 제자리 판정 상자와 한 장만 잘린 스프라이트",
    excerpt: "관통탄, 총검돌격, 확산탄. 총 스킬 세 개가 데미지는 들어가는데 앞으로 날아가는 건 하나도 없었습니다. 원인은 두 가지였습니다. 판정 상자에 속도가 없었고, 스프라이트 시트에는 여러 프레임짜리 원본에서 한 장만 잘려 들어가 있었습니다. 판정에 속도를 싣고, 자동 추출을 더 다듬는 대신 팀원과 156픽셀 셀 규격을 정해 시트를 다시 만든 기록입니다.",
    date: "2026.08.10.",
    tags: [
      "Phaser",
      "스프라이트",
      "게임개발"
    ],
    category: "dev",
    tone: "blue",
    mark: "GS",
    readTime: "11 min read",
    lead: "팀원이 브라우저 콘솔에서 스킬을 하나씩 켜 보며 테스트하다가 이상한 점을 발견했습니다. 관통탄을 쏘면 이펙트가 번쩍하고 데미지도 들어가는데, 정작 앞으로 날아가는 게 없었습니다. 확인해 보니 관통탄만이 아니었습니다. 총검돌격과 확산탄도 그랬고, 대시 스킬인 질주의 잔영도 몸이 제자리였습니다. 겉으로는 발사체가 안 나가는 버그 하나였지만, 판정 상자가 움직이지 않는 구조 문제와 스프라이트가 한 프레임만 잘려 들어간 에셋 파이프라인 문제가 겹쳐 있었습니다.",
    sections: [
      {
        heading: "데미지는 들어가는데 나가는 게 없다",
        body: [
          "관통탄 구현을 열어 보니 이유가 바로 보였습니다. 플레이어 앞 90픽셀 지점에 150x24짜리 보이지 않는 판정 상자를 만들고 120밀리초 뒤에 지우는 게 전부였습니다. 상자에 속도가 없으니 아무것도 날아가지 않습니다. 그래도 바로 앞의 적은 맞으니 데미지 숫자는 떠서 증상이 더 헷갈렸습니다. 이름은 꿰뚫는 한 발인데 실제로는 앞에 잠깐 생겼다 사라지는 장판이었습니다.",
          "같은 게임의 검기 스킬은 제대로 날아가고 있었습니다. 검기는 판정 상자에 setVelocityX로 속도를 주고, 이펙트 스프라이트가 매 프레임 상자 위치를 따라가는 구조였습니다. 올바른 패턴이 같은 파일 안에 이미 있었던 셈입니다. 총 스킬 세 개만 나중에 급하게 추가되면서 제자리 상자로 구현됐고, 이펙트가 화려해서 판정이 제자리라는 걸 아무도 눈치채지 못했습니다. 그래서 총 스킬도 검기와 같은 구조로 바꿨습니다. 상자에 속도를 싣고 이펙트가 상자를 따라가게 했습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "수정. 판정 상자에 속도를 싣고 이펙트가 따라가게 했다.",
            code: "// before: 제자리 상자 120ms. 사실상 장판이었다.\nconst box = this.scene.physics.add.image(sprite.x + dir * 90, sprite.y, TEXTURE.playerAttack);\nthis.scene.time.delayedCall(120, () => box.destroy());\n\n// after: 날아가는 관통탄. 경로의 적을 전부 맞힌다.\nconst body = box.body as Phaser.Physics.Arcade.Body;\nbody.setAllowGravity(false);\nbody.setVelocityX(dir * upgrade.pierceSpeed);           // 1500px/s\nthis.scene.time.delayedCall(upgrade.pierceLifeMs, () => box.destroy());\nthis.followSkillVfx(\"skillPierceBurst\", box, dir, scale); // 이펙트 동행"
          },
          "수치는 스킬 성격에 맞게 달리 줬습니다. 관통탄은 빠르고 길게 1500px/s로 420밀리초, 총검돌격은 짧고 묵직하게 900px/s로 220밀리초입니다. 확산탄은 세 갈래가 부챗살로 벌어지도록 위아래 갈래에 y속도를 얹었습니다. 질주의 잔영은 발사체가 아니라 몸이 나가야 하는 스킬이라 접근을 달리했습니다. 기존 대시의 상태 기계인 isDashing을 빌려 실제로 150픽셀을 짓쳐 들게 했더니, 지상에서 수평을 유지하는 처리와 잔상 이펙트, 대시 중 무적까지 그대로 따라왔습니다. 스킬 이름이 질주의 잔영이라 잔상은 오히려 더 잘 어울렸습니다."
        ]
      },
      {
        heading: "스프라이트도 한 장뿐이었다",
        body: [
          "판정을 고치고 나니 팀원이 다른 문제를 짚었습니다. \"분명 모든 스킬 프레임을 5장 이상 줬는데 왜 그림이 한 장만 나와?\" 시트 등록을 확인해 보니 정말로 총 스킬 세 개만 frames: 1로 잡혀 있었고, PNG 파일 자체도 한 프레임 크기였습니다. 며칠 전 여러 이펙트가 뒤섞인 큰 콜라주 이미지에서 스킬별 그림을 잘라 넣었는데, 그때 총 스킬들은 여러 프레임 중 한 장씩만 잘려 들어갔습니다.",
          "원본 콜라주에서 나머지 프레임을 다시 뽑으면 될 거라 생각했지만 쉽지 않았습니다. 프레임들이 균일한 격자가 아니라 제각각의 간격으로 흩어져 있었습니다. 먼저 알파 채널을 세로로 투영해 빈 열을 찾아 자르는 방법을 써 봤는데, 이펙트의 잔광이 이웃 프레임과 겹쳐 여러 프레임이 한 덩어리로 붙어 나왔습니다. 이어서 밝은 코어를 기준으로 나누는 방법, 투영 그래프의 골짜기를 찾아 자르는 방법까지 시도했습니다.",
          {
            type: "image",
            src: "/blog/wave-valley-segmentation.png",
            alt: "검기 이펙트 스트립에 골짜기 분할로 찾은 프레임 경계선이 그려진 모습",
            caption: "골짜기 분할로 검기 스트립을 자른 결과. 여기까지는 그럭저럭 갔지만, 권총 이펙트에서는 총과 화염이 반씩 잘렸다."
          },
          "골짜기 분할로 검기 같은 스트립은 그럭저럭 잘렸지만 권총 계열에서 막혔습니다. 권총 본체와 총구 화염이 딱 붙어 있어서 어디를 잘라도 반쪽짜리 프레임이 나왔습니다. 알고리즘을 더 정교하게 다듬을 수도 있었지만 여기서 멈췄습니다."
        ]
      },
      {
        heading: "자동 추출 대신 규격을 정했다",
        body: [
          "불규칙한 데이터를 코드로 감당하기보다 데이터를 규칙적으로 만들고 코드는 단순하게 두기로 했습니다. 에셋을 만드는 팀원에게 규격을 제안했습니다. 프레임마다 정사각형 셀, 가로 한 줄, 잔광까지 포함해 셀 침범 금지, 배경 투명. 이것만 맞춰 주면 코드는 등분해서 자르기만 하면 됩니다.",
          "팀원이 156픽셀 그리드로 전 스킬 스트립을 다시 정렬해 줬고, 그 뒤로 추출은 단순한 계산이 됐습니다. 이미지 너비를 셀 수로 나눠 등분하고, 각 셀 안에서 알파 픽셀의 타이트한 경계만 다시 재면 됩니다.",
          {
            type: "image",
            src: "/blog/gun-skills-grid.png",
            alt: "팀원이 156픽셀 그리드로 재정렬한 권총 스킬 스트립. 셀 경계선이 프레임 사이를 깔끔하게 지나간다",
            caption: "팀원이 그리드로 재정렬해 준 관통탄 스트립. 경계선이 그림을 건드리지 않고 지나간다. 이러면 코드는 등분만 하면 된다."
          },
          "그렇게 검기 9프레임, 검극 8프레임, 검무 5프레임, 질주 7프레임, 도약 6프레임이 그대로 살아났습니다. 관통탄은 한 단계 더 나가 총구 화염과 비행 탄환을 아예 분리했습니다. 발사 지점에서는 화염 4프레임이 제자리에서 터지고, 탄환 3프레임은 루프로 돌면서 날아갑니다. 쏘는 느낌이 확실히 달라졌습니다.",
          {
            type: "image",
            src: "/blog/gun-skills-sheets.png",
            alt: "재추출한 총 스킬 시트 세 장. 관통탄 탄환, 총검돌격 궤적, 확산탄 부채꼴이 프레임별로 정리되어 있다",
            caption: "재추출을 마친 총 스킬 시트들. 위에서부터 관통탄 비행 탄환, 총검돌격 3단 궤적, 확산탄 부채꼴 2프레임."
          },
          "추출 스크립트는 30줄이 됐고, 앞으로 에셋이 추가돼도 같은 규격이면 코드는 그대로입니다. 돌아보면 이번 작업에서 가장 중요한 결정이었습니다. 파이프라인 규격을 정하는 10분짜리 대화가 세그멘테이션 알고리즘에 쓴 몇 시간보다 쌌습니다."
        ]
      },
      {
        heading: "루프 애니메이션과 이펙트 정리 조건",
        body: [
          "비행 탄환을 루프 애니메이션으로 바꾸자 문제가 하나 더 드러났습니다. 이펙트를 발사체에 따라붙이는 함수는 애니메이션이 끝나면 이펙트를 지우는 방식으로 정리하고 있었는데, 루프 애니메이션은 끝나지 않습니다. 발사체가 수명을 다해 사라져도 이펙트만 마지막 위치에 남아 계속 재생됐습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "따라다니는 틱에서 대상이 사라지면 이펙트도 함께 지운다.",
            code: "const tick = this.scene.time.addEvent({\n  delay: 16, loop: true,\n  callback: () => {\n    if (!fx.active) { tick.remove(false); return; }\n    // 루프 애니메이션은 ANIMATION_COMPLETE가 영영 안 온다.\n    // 발사체가 사라지는 순간 여기서 함께 지워야 한다.\n    if (!target.active) { tick.remove(false); fx.destroy(); return; }\n    fx.setPosition(target.x, target.y);\n  },\n});"
          },
          "완료 시점에 정리하는 방식은 유한한 애니메이션에서만 성립합니다. 루프를 도입하면서 정리 조건을 대상의 수명으로 옮겨야 했고, 위치를 따라가던 틱이 약 16밀리초마다 대상을 확인하고 있었으니 그 자리에서 이펙트도 함께 지우게 했습니다."
        ]
      },
      {
        heading: "확산탄 이펙트가 몸 뒤에서 나오던 이유",
        body: [
          "마무리할 즈음 \"확산탄이 내 뒤에서 생성된다\"는 제보가 하나 더 왔습니다. 판정 상자는 분명 앞에 만드는데도요. 원인은 이펙트 그림의 원점이었습니다. 부채꼴 이펙트의 셀 폭이 207픽셀인데 원점이 가운데라, 발사 지점에 걸면 그림의 뒤쪽 절반 100픽셀이 플레이어 뒤로 삐져나왔습니다. 원점을 그림 앞머리 쪽 0.08로 옮기니 부채꼴이 진행 방향으로만 펼쳐졌습니다. 좌우 반전도 원점 기준으로 뒤집히니까 왼쪽을 볼 때도 똑같이 앞으로만 나갑니다.",
          "세 문제 모두 화면에 보이지 않는 속성 하나가 잘못 잡힌 경우였습니다. 판정 상자의 속도, 시트의 프레임 수, 이펙트의 원점이었고, 그럴듯한 이펙트가 재생되는 동안에는 아무도 알아채지 못했습니다. 다음부터 스킬을 테스트할 때는 이펙트를 끄고 판정 상자부터 그려 보려고 합니다.",
          "고친 스킬들은 아래에서 직접 써 볼 수 있습니다. 게임을 시작해 무기를 얻으면 스킬 슬롯이 열립니다.",
          {
            type: "link",
            href: "https://nullstage.github.io/null/",
            label: "게임 플레이하기"
          },
          {
            type: "link",
            href: "https://github.com/nullstage/null",
            label: "GitHub 저장소"
          }
        ]
      }
    ]
  },
  {
    slug: "discord-chat-mirror-sse",
    number: "08",
    title: "가짜 방송 채팅을 디스코드 실시간 미러로 바꿨다",
    excerpt: "e스포츠 경매 방송 화면의 채팅 패널은 랜덤 템플릿을 뿌리는 클라이언트 시뮬레이션이었습니다. 이를 실제 디스코드 채널을 비추는 읽기 전용 미러로 바꾸면서 범위를 좁히고, 수신 방식을 고르고, 채팅 경로를 경매 상태와 분리하고, 봇이 없을 때의 폴백을 정한 과정을 정리했습니다.",
    date: "2026.06.21.",
    tags: [
      "Discord",
      "SSE",
      "Next.js"
    ],
    category: "dev",
    tone: "blue",
    mark: "DC",
    readTime: "9 min read",
    lead: "팀 단위로 선수를 입찰하는 e스포츠 경매 웹앱을 만들고 있습니다. 화면 한쪽의 채팅 패널은 그동안 미리 적어 둔 문장 몇 개를 4초마다 랜덤으로 뿌리는 가짜였습니다. 이번 작업은 그 자리에 실제 디스코드 채널의 메시지를 띄우는 것이었습니다. 코드 양은 많지 않았는데 정할 것이 많았습니다. 무엇까지 만들지, 새 메시지를 어떻게 받을지, 어떤 경로로 화면까지 보낼지, 봇이 없을 때 패널을 어떻게 할지. 이 글은 그 결정들을 순서대로 적은 기록입니다.",
    sections: [
      {
        heading: "가짜 채팅을 읽기 전용 미러로 바꾸기로 했다",
        body: [
          "기존 채팅 컴포넌트는 대놓고 가짜였습니다. CHAT_TEMPLATES라는 문장 배열에서 setInterval로 4초마다 하나를 뽑아 화면에 쌓았고, 주석에도 '채팅은 서버 비범위, 방송 분위기용 클라이언트 시뮬레이션'이라고 적혀 있었습니다. 방송 화면이 비어 보이지 않게 하려는 임시방편이었습니다.",
          "그런데 경매를 실제로 돌려 보니 시청자들은 디스코드에 모여 이야기하고 있었습니다. 그 대화는 화면에 나오지 않고 미리 적어 둔 농담만 돌았습니다. 그래서 진짜 채팅을 띄우기로 했습니다.",
          "디스코드 연동이라고 하면 세 가지를 떠올릴 수 있습니다. 디스코드 메시지를 웹으로 가져와 보여 주는 것, 웹에서 입력한 글을 디스코드로도 보내는 양방향 연동, 입찰·낙찰 같은 경매 이벤트를 디스코드에 알리는 것. 셋은 전혀 다른 작업입니다.",
          "이번에 필요한 건 첫 번째뿐이었습니다. 경매 화면은 보여 주는 화면이지 입력받는 화면이 아니고, 채팅은 시청자들이 디스코드에서 나누는 대화입니다. 웹에 입력창을 달면 인증, 도배, 악용 같은 문제가 따라오는데 지금 얻을 가치에 비해 부담이 큽니다. 그래서 양방향 연동과 이벤트 알림은 빼고 범위를 한 문장으로 정했습니다. '지정한 디스코드 채널의 메시지를 경매 화면에 실시간으로, 단방향으로 비춘다.'"
        ]
      },
      {
        heading: "새 메시지는 게이트웨이 봇으로 받는다",
        body: [
          "다음은 디스코드에 올라온 새 메시지를 어떻게 알아챌지였습니다. 후보는 셋이었습니다.",
          "REST API를 주기적으로 조회하는 폴링은 구현이 가장 쉽지만 수 초의 지연이 생기고 레이트리밋도 신경 써야 합니다. 방송 채팅은 지연이 느껴지면 맛이 떨어집니다. 디스코드 게이트웨이(웹소켓)에 직접 붙는 방법은 라이브러리 없이도 되지만 하트비트, 재연결, 세션 리줌을 직접 짜야 하고 이런 코드는 틀리기 쉽습니다. discord.js로 게이트웨이 봇을 띄우면 의존성이 하나 늘어나는 대신 연결, 재연결, 인텐트 처리를 라이브러리가 맡아 줍니다.",
          "결정은 기존 아키텍처를 보고 내렸습니다. 이 앱은 경매 타이머를 메모리에 들고 도는 단일 상주 Node 프로세스였습니다. 웹소켓을 계속 붙잡고 있을 프로세스가 이미 떠 있었던 셈입니다. 서버리스였다면 게이트웨이 상시 연결이 어색했겠지만 여기서는 무리가 없었습니다. 그래서 discord.js 게이트웨이 봇으로 정했고, 인텐트는 Guilds, GuildMessages, 그리고 본문을 읽기 위한 MessageContent 세 개를 켭니다."
        ]
      },
      {
        heading: "채팅을 경매 스냅샷에 끼워 넣지 않았다",
        body: [
          "이 앱은 이미 SSE(Server-Sent Events)로 경매 상태를 실시간 브로드캐스트하고 있었습니다. 입찰이 들어오면 전체 경매 스냅샷을 만들어 모든 클라이언트에 보내는 구조입니다. 처음엔 채팅도 그 스냅샷에 같이 넣으면 되겠다고 생각했습니다.",
          "하지만 채팅은 경매 상태와 관련이 없고 훨씬 자주 올라옵니다. 채팅 한 줄마다 팀·선수·포인트가 다 담긴 스냅샷을 다시 만들어 모두에게 보내면 관심사가 섞이고 트래픽도 낭비됩니다. 더 직접적인 문제도 있었습니다. 클라이언트의 경매 구독 로직은 받은 프레임을 무조건 경매 스냅샷으로 파싱하기 때문에 채팅을 같은 채널에 섞으면 파싱이 깨집니다.",
          "그래서 채팅 경로를 따로 만들었습니다. 채팅 전용 구독자 집합과 버퍼를 가진 chatBus 모듈, 그리고 별도 SSE 엔드포인트인 /api/chat/stream입니다. 구조는 경매용 SSE와 같고, 데이터와 수명이 다른 두 흐름을 나눠 뒀을 뿐입니다. publishChat()은 메시지를 버퍼에 넣은 뒤 모든 구독자에게 보냅니다. 보내다 예외가 나면 그 전송만 건너뛸 뿐 구독자를 지우지는 않습니다(주석에는 '버린다'고 적었지만 실제 동작은 무시입니다). 구독 해제는 연결이 끊길 때 스트림의 cancel()에서 합니다.",
          {
            type: "code",
            language: "typescript",
            caption: "chatBus: 채팅 전용 구독자 + 최근 기록 링버퍼",
            code: "const subscribers = new Set<Subscriber>();\nconst buffer: ChatMsg[] = [];\n\nexport function publishChat(msg: ChatMsg): void {\n  buffer.push(msg);\n  if (buffer.length > MAX_CHAT_HISTORY)\n    buffer.splice(0, buffer.length - MAX_CHAT_HISTORY);\n\n  const payload = `data: ${JSON.stringify(msg)}\\n\\n`;\n  for (const fn of subscribers) {\n    try { fn(payload); } catch { /* 끊긴 클라이언트는 버린다 */ }\n  }\n}"
          }
        ]
      },
      {
        heading: "봇은 첫 접속 때 한 번만 켠다",
        body: [
          "게이트웨이 봇은 프로세스에서 한 번만 로그인하면 됩니다. 그런데 Next.js에서는 '서버가 시작될 때 여기서 한 번 실행'할 자리가 바로 보이지 않았습니다. 코드를 읽어 보니 이 앱은 비슷한 문제를 이미 풀어 둔 상태였습니다. 경매 SSE 라우트는 접속이 들어올 때 recoverTimer()를 호출해 진행 중이던 타이머가 있으면 복구하는 지연 초기화를 쓰고 있었습니다.",
          "그 패턴을 그대로 가져왔습니다. ensureDiscordStarted()를 만들고 모듈 레벨 플래그로 막아 최초 한 번만 로그인하게 했습니다. 누군가 채팅 SSE 엔드포인트에 접속하면 이 함수가 불리고 봇은 그때 한 번 깨어납니다. 이미 있는 컨벤션을 따르면 코드를 읽는 사람이 덜 헷갈리고 저도 새 버그를 만들 여지가 줄어듭니다.",
          {
            type: "code",
            language: "typescript",
            caption: "ensureDiscordStarted: 최초 1회 가드 + 폴백 강등",
            code: "export function ensureDiscordStarted(): void {\n  if (started) return;\n  started = true;\n\n  const token = process.env.DISCORD_BOT_TOKEN;\n  const channelId = process.env.DISCORD_CHANNEL_ID;\n\n  // 토큰/채널이 없으면 봇을 켜지 않고 시뮬레이션으로 폴백\n  if (!token || !channelId) {\n    startSimulationFallback();\n    return;\n  }\n\n  const client = new Client({\n    intents: [\n      GatewayIntentBits.Guilds,\n      GatewayIntentBits.GuildMessages,\n      GatewayIntentBits.MessageContent,\n    ],\n  });\n\n  client.on(Events.MessageCreate, (message) => {\n    if (message.channelId !== channelId) return; // 대상 채널만\n    if (message.author.bot) return;               // 봇 메시지 제외\n    const content = message.content.trim();\n    if (!content) return;                         // 첨부만 있는 글 제외\n\n    const sender = message.member?.displayName ?? message.author.username;\n    publishChat({ sender, message: content, color: colorFor(sender) });\n  });\n\n  // 로그인 실패해도 화면이 죽지 않게 폴백으로 강등\n  client.login(token).catch(() => startSimulationFallback());\n}"
          }
        ]
      },
      {
        heading: "늦게 들어온 사람에게는 최근 기록부터 보낸다",
        body: [
          "SSE로 방금 접속한 클라이언트는 그 뒤에 올라오는 메시지만 받습니다. 경매 중간에 들어온 사람의 채팅 패널은 한동안 비어 있게 되는데, 방송 화면에서 빈 패널은 꽤 어색합니다.",
          "그래서 chatBus에 최근 메시지를 최대 30개까지 담는 배열을 뒀습니다. 새 메시지는 뒤에 쌓고 30개를 넘으면 앞에서 잘라냅니다. 코드 캡션에는 링버퍼라고 적었지만 실제로는 배열 앞쪽을 잘라 내는 단순한 방식입니다. 채팅 SSE에 새 연결이 붙으면 구독자로 등록하기 전에 이 기록부터 보냅니다. 그래서 늦게 들어와도 패널이 바로 채워집니다. 기록 전송과 구독 등록은 start() 안에서 await 없이 이어서 실행되므로 그 사이에 새 메시지가 끼어들 틈은 없습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "채팅 SSE: 접속 즉시 최근 기록부터 흘려보낸다",
            code: "const stream = new ReadableStream({\n  start(controller) {\n    const send = (s: string) => {\n      try { controller.enqueue(encoder.encode(s)); } catch {}\n    };\n    // 접속 즉시 최근 기록을 전송해 빈 패널을 피한다\n    for (const msg of recentChat())\n      send(`data: ${JSON.stringify(msg)}\\n\\n`);\n    unsub = subscribeChat(send);\n  },\n  cancel() { unsub(); },\n});"
          },
          "디스코드 메시지를 DB에 영구 저장하지는 않습니다. 방송 분위기를 위한 미러라서 메모리에 최근 몇 개만 들고 있으면 충분하다고 판단했습니다."
        ]
      },
      {
        heading: "봇이 없으면 예전 시뮬레이션이 대신 돈다",
        body: [
          "봇 토큰이나 채널 ID가 설정되지 않은 환경(개발·데모)에서 채팅 패널을 어떻게 할지도 정해야 했습니다. 빈 패널로 두거나, 예전 랜덤 시뮬레이션을 서버 쪽 폴백으로 살려 두거나 둘 중 하나였습니다.",
          "폴백을 골랐습니다. 봇이 없으면 서버가 기존 CHAT_TEMPLATES를 4초마다 채팅 버스로 보내고, 봇이 있으면 그 자리를 실제 디스코드 메시지가 채웁니다. 클라이언트는 어느 쪽이든 /api/chat/stream을 구독할 뿐이라 메시지가 어디서 왔는지 신경 쓰지 않아도 됩니다. 봇 로그인이 실패할 때도 자동으로 시뮬레이션으로 넘어가게 했습니다. 어떤 경우에도 방송 화면의 채팅 패널이 비지 않게 하는 것이 목표였습니다.",
          "처음에 지우려던 가짜 채팅 코드는 이렇게 폴백 역할로 남았습니다."
        ]
      },
      {
        heading: "클라이언트는 거의 바뀌지 않았다",
        body: [
          "서버 쪽 흐름을 정리해 두니 화면 컴포넌트는 손볼 데가 거의 없었습니다. setInterval로 가짜 문장을 뽑던 부분을 EventSource 구독으로 바꾼 게 전부입니다. 받은 메시지를 최근 30개까지만 쌓아 보여 주는 렌더링 로직은 그대로 썼습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "StreamChat: 시뮬레이션 대신 SSE 구독",
            code: "useEffect(() => {\n  const es = new EventSource(\"/api/chat/stream\");\n  es.onmessage = (e) => {\n    try {\n      const msg = JSON.parse(e.data) as ChatMessage;\n      setChat((prev) => [...prev, msg].slice(-MAX_CHAT_HISTORY));\n    } catch { /* 깨진 프레임은 무시 */ }\n  };\n  return () => es.close();\n}, []);"
          },
          "발신자 색도 챙겼습니다. 디스코드 역할 색이 기본값이 아니면 그 색을 쓰고, 아니면 닉네임을 해시해 고정 팔레트에서 색을 하나 고릅니다. 같은 사람은 늘 같은 색으로 보이니 누가 말하는지 색으로도 구분됩니다."
        ]
      },
      {
        heading: "남겨 둔 기준과 단일 프로세스라는 한계",
        body: [
          "이번 작업에서 시간이 든 곳은 코드보다 결정이었습니다. 그중 다음에도 써먹을 기준은 두 가지입니다. 하나는 관심사와 빈도가 다른 데이터를 한 채널에 섞지 않는 것입니다. 채팅을 경매 스냅샷에 넣었다면 트래픽 낭비 이전에 클라이언트 파싱부터 깨졌을 겁니다. 다른 하나는 새 패턴을 만들기 전에 코드베이스가 같은 문제를 어떻게 풀었는지 먼저 보는 것입니다. recoverTimer의 지연 초기화를 그대로 따라간 것이 이번 작업에서 가장 덜 위험한 선택이었습니다.",
          "이 구조는 단일 프로세스를 전제로 합니다. 메모리에 둔 구독자 집합과 최근 기록 버퍼는 인스턴스가 하나일 때만 맞습니다. 여러 인스턴스로 늘린다면 Postgres LISTEN/NOTIFY나 Redis pub/sub로 바꿔야 한다는 메모를 코드에 남겨 뒀습니다. 필요 없는 구조를 미리 만들기보다 어떤 조건에서 바꿔야 하는지만 적어 두는 정도가 지금 단계에 맞다고 봤습니다."
        ]
      }
    ]
  },
  {
    slug: "electron-build-hang-icloud",
    number: "07",
    title: "Electron 빌드가 멈춘 줄 알았는데 iCloud 동기화 때문이었다",
    excerpt: "electron-builder가 출력 없이 멈춘 것처럼 보였습니다. require 추적과 네이티브 스택 분석, 빗나간 가설 세 개를 거쳐 node_modules 파일 하나를 처음 읽는 데 2.9초가 걸린다는 걸 확인했고, 원인은 iCloud로 동기화되던 node_modules였습니다. 그 디버깅 과정을 순서대로 정리했습니다.",
    date: "2026.06.17.",
    tags: [
      "Electron",
      "Debugging",
      "macOS"
    ],
    category: "dev",
    tone: "green",
    mark: "EB",
    readTime: "12 min read",
    lead: "유성구 당직 주차민원 분석 프로그램을 Electron 앱으로 빌드해 배포용 .dmg를 뽑아야 했습니다. 그런데 electron-builder가 아무 출력 없이 멈췄습니다. 끝까지 기다려 보니 require(\"electron-builder\") 첫 실행에 52.4초가 걸렸고, 나중에는 node_modules의 작은 파일 하나를 처음 읽는 데 2871ms가 걸린다는 것도 확인했습니다. 앱 코드도, electron-builder도, Node도 문제가 아니었습니다. 프로젝트가 iCloud로 동기화되는 Desktop 아래에 있었던 것이 원인이었습니다. 버전, asar, Spotlight를 차례로 의심했다가 빗나간 과정까지 건너뛰지 않고 적었습니다.",
    sections: [
      {
        heading: "어떤 프로그램이었나",
        body: [
          "유성구청 당직실에서 밤 시간대에 들어오는 주차 민원을 분석하는 데스크톱 프로그램입니다. 엑셀로 쌓여 있던 민원 처리 목록을 불러와 시간대별·지역별로 어디서 민원이 자주 생기는지 보여 줍니다. 화면은 Next.js로 만들어 정적 파일로 익스포트하고, 그 화면을 Electron이 감싸 데스크톱 앱으로 띄우며, 데이터는 better-sqlite3에 담습니다. 엑셀 임포트, 기간/지역/유형별 분석, 대시보드까지 기능은 다 동작했고 남은 일은 당직실 컴퓨터에 설치할 .dmg를 만드는 것뿐이었습니다. 보통은 명령어 한 줄이면 끝나는 단계입니다.",
          "npm run build:mac을 돌리면 렌더러 빌드와 Electron 컴파일까지는 잘 지나갔습니다. 그런데 electron-builder가 패키징을 시작하면 로그가 멈추고 아무리 기다려도 돌아오지 않았습니다. 처음 메모에는 이렇게 적었습니다. 'electron-builder는 앱 코드 문제가 아니라 패키징 도구 로딩 단계에서 멈춘다. require(\"electron-builder\") 자체가 출력 없이 정지한다.' 이 진단은 절반만 맞았고, 틀린 절반 때문에 한동안 엉뚱한 방향을 팠습니다.",
          "버전을 올리거나 캐시를 지우는 식으로 곧장 뭔가를 바꿔 보고 싶었지만, 그러면 변수만 늘어납니다. 그래서 근본 원인을 증거로 확인하기 전에는 아무것도 고치지 않는다는 규칙을 세웠습니다. 정말 멈추는지, 어디서 멈추는지, 매번 같은지를 먼저 숫자로 확인하고 고치는 건 그다음에 하기로 했습니다."
        ]
      },
      {
        heading: "정말 멈춘 게 맞나",
        body: [
          "먼저 electron-builder의 CLI를 직접 호출해 봤습니다. --version조차 30초 타임아웃 안에 응답이 없었습니다. 여기까지는 메모와 같았습니다. 멈췄다고 단정하기 전에 타임아웃을 90초로 늘리고 기다려 봤습니다.",
          {
            type: "code",
            language: "text",
            caption: "require(\"electron-builder\") 를 끝까지 기다려보면",
            code: "1차 실행 (npm install 직후) : 52.4 초 만에 로드 완료\n2차 실행                    : 0.3 초\n이후 새 프로세스 x2          : 0.6 초 / 0.6 초"
          },
          "멈춘 게 아니었습니다. 첫 실행은 52초가 걸렸지만 끝나긴 끝났고, 두 번째부터는 0.3초였습니다. 영구 정지(데드락)가 아니라 첫 접근만 비정상적으로 느리고 그 뒤로는 캐싱되는 패턴입니다. 이런 모양은 보통 OS가 갓 만들어진 파일을 처음 만질 때 무언가를 검사하고, 한 번 검사한 파일은 캐싱해 빨라지는 경우에 나타납니다.",
          "그래서 첫 가설을 세웠습니다. 'npm install로 막 풀린 node_modules를 macOS가 첫 접근 때 스캔(Gatekeeper나 Spotlight)하느라 느리다.' 방향은 맞았지만 실제로 시간을 잡아먹던 주체는 한참 뒤에야 확인했습니다."
        ]
      },
      {
        heading: "require 안으로 들어가 보기",
        body: [
          "52초 동안 정확히 어디서 시간을 쓰는지 알고 싶었습니다. Node의 require를 가로채 모듈을 로드할 때마다 시작과 끝을 파일에 기록하는 인터셉터를 끼웠습니다. 끝이 기록되지 않은 require가 있으면 거기서 막힌 것이고, 시작과 끝 사이가 길면 거기가 느린 구간입니다.",
          {
            type: "code",
            language: "typescript",
            caption: "require 시작/끝을 기록해 '돌아오지 않는' 모듈 찾기",
            code: "const orig = Module.prototype.require;\nModule.prototype.require = function (id) {\n  fs.appendFileSync(log, \"START \" + id + \"\\n\");\n  const r = orig.apply(this, arguments);\n  fs.appendFileSync(log, \"END   \" + id + \"\\n\");\n  return r;\n};"
          },
          "추적해 보니 멈추기 직전의 체인은 app-builder-lib → PublishManager → BitbucketPublisher → form-data → get-intrinsic → math-intrinsics/min이었습니다. START만 찍히고 END가 없는 마지막 모듈이 math-intrinsics/min이었습니다.",
          "그런데 math-intrinsics/min.js는 module.exports = Math.min 한 줄이 전부였고, 단독으로 require하면 1ms 만에 로드됐습니다. 이 파일 자체가 느린 건 아니었습니다. require 인터셉터는 require 호출의 시작과 끝만 잡을 뿐 그 사이의 일반 코드 실행은 잡지 못합니다. 그래서 시간이 사라지는 곳을 min을 require한 뒤 이어지는 get-intrinsic의 top-level 코드, 또는 그 require 과정에서 일어나는 파일 접근 중 하나로 좁혔습니다. get-intrinsic만 단독으로 require해 보니 어떤 때는 8초, 어떤 때는 3초가 걸렸습니다.",
          "이 들쭉날쭉한 시간이 중요한 단서였습니다. 같은 코드의 실행 시간이 8초와 3초 사이를 오간다면 코드보다는 그 바깥, 디스크나 OS 계층에서 무언가가 끼어들고 있을 가능성이 큽니다. 원인을 확정할 수는 없었지만 어디를 의심할지는 정해졌습니다."
        ]
      },
      {
        heading: "패키징도 같은 증상이었다",
        body: [
          "require는 결국 끝난다는 걸 알았으니 실제로 막히는 패키징 단계로 돌아갔습니다. 이번엔 프로세스를 죽이지 않고 살아 있는 상태로 들여다봤습니다. macOS의 sample로 네이티브 스택을 뜨고 lsof로 어떤 파일을 붙잡고 있는지 확인했습니다.",
          {
            type: "code",
            language: "text",
            caption: "멈춘 패키징 프로세스의 메인 스레드: 그냥 I/O를 기다리는 중",
            code: "메인 스레드:\n  uv_run -> uv__io_poll -> kevent   (이벤트 루프 유휴)\n워커 스레드 4개:\n  uv_cond_wait                      (전부 유휴, 할 일 없음)\nCPU: 0.0%   자식 프로세스: 없음   네트워크 연결: 없음"
          },
          "CPU는 0%였습니다. 무한 루프였다면 CPU가 100%였을 테니 루프는 아니었습니다. 이벤트 루프는 kevent에서 이벤트를 기다리고 있었고 워커 스레드도 모두 쉬고 있었습니다. 이때는 비동기 파일 작업의 콜백이 돌아오지 않는 데드락이라고 의심했습니다. 그런데 lsof를 시간 간격을 두고 찍어 보니 다른 모습이 보였습니다.",
          {
            type: "code",
            language: "text",
            caption: "복사 자식 프로세스가 붙잡은 파일 핸들: 계속 쌓이기만 한다",
            code: "[30초] 열린 node_modules fd: 15\n[60초] 49\n[90초] 68\n[150초] 98\n[180초] 106   (열기만 하고 닫히지 않음 = 복사가 완료되지 못함)\n같은 시간 dist 디렉토리 증가량: 약 6MB / 3분  (~33KB/s)"
          },
          "파일을 열기만 하고 거의 닫지 못하는 동안 dist는 3분에 약 6MB, 초당 33KB 정도씩 늘고 있었습니다. 250MB가 넘는 node_modules를 이 속도로 복사하면 몇 시간이 걸립니다. 멈춘 게 아니라 극단적으로 느려서 멈춘 것처럼 보일 수도 있었습니다. 데드락인지 느림인지를 갈라야 했습니다."
        ]
      },
      {
        heading: "버전을 올려 봤다",
        body: [
          "가장 먼저 떠오른 설명은 버전 부정합이었습니다. 프로젝트는 2023년 말 버전인 electron-builder 24.13.3을 쓰고 있었고, 패키징하려는 Electron은 41, Node는 22로 둘 다 훨씬 최신이었습니다. 오래된 빌더가 새 런타임에서 데드락을 일으킨다는 건 충분히 있을 법한 이야기였습니다.",
          "electron-builder를 최신인 26.15.3으로 올리고 다시 빌드했습니다. 모듈 식별 단계까지는 조금 더 나아가는 듯했지만 node_modules를 복사하는 같은 지점에서 멈췄고, 스택도 똑같이 kevent 유휴 상태였습니다. 버전 문제는 아니었습니다. 최신 버전이 더 안전하니 26은 그대로 두었습니다."
        ]
      },
      {
        heading: "asar를 꺼 봤다",
        body: [
          "electron-builder는 앱 파일을 asar라는 아카이브 하나로 묶습니다. 이 패킹 단계도 의심스러웠습니다. better-sqlite3 같은 네이티브 모듈은 asar에서 빼내야(unpack) 하는데, 마침 멈추는 지점이 그 native .node 파일을 처리한 직후였기 때문입니다.",
          "asar를 끄고(-c.asar=false) 돌렸습니다. asar를 끄면 파일을 아카이브로 묶지 않고 그냥 복사하므로, 패커가 원인이라면 통과해야 합니다. 결과는 같은 지점에서의 멈춤이었습니다. asar로 묶든 그냥 복사하든 파일을 복사하는 동작 자체가 느렸습니다. 패커도 원인이 아니었습니다."
        ]
      },
      {
        heading: "Spotlight 인덱싱을 꺼 봤다",
        body: [
          "처음 세운 가설로 돌아왔습니다. Spotlight가 갓 설치된 node_modules를 인덱싱하느라 파일 접근과 경합한다는 가설입니다. 확인해 보니 mdworker_shared가 CPU 23%로 돌고 있었고, lsof로 보면 mdworker가 바로 그때 node_modules/typescript 안의 파일을 열어 인덱싱하고 있었습니다.",
          "그래서 Spotlight 인덱싱을 껐습니다(sudo mdutil -i off /System/Volumes/Data). 인덱싱이 disabled로 바뀌고 mdworker가 더 이상 node_modules를 건드리지 않는 것까지 확인한 뒤 다시 빌드했습니다. 복사 속도는 여전히 12KB/s였습니다. Spotlight도 주된 원인은 아니었습니다.",
          "세 번 연속으로 가설이 빗나갔습니다. 수정 시도가 세 번 실패하면 개별 가설보다 접근 방식을 의심하라는 디버깅 원칙이 있습니다. 돌아보니 저는 계속 electron-builder의 복사 로직이라는 같은 층위만 두드리고 있었습니다."
        ]
      },
      {
        heading: "파일 한 개를 읽는 데 얼마나 걸리나",
        body: [
          "electron-builder는 잠시 잊고 한 층 아래의 질문으로 내려갔습니다. 이 폴더에서 작은 파일 하나를 그냥 읽는 데 얼마나 걸리는가. 빌더의 복사가 느린 이유가 파일 읽기 자체에 있다면 빌더 안을 아무리 뒤져도 답이 나오지 않습니다. cat으로 typescript 타입 정의 파일 102개를 읽어 봤는데 20초가 지나도 끝나지 않았습니다. 작은 텍스트 파일 100여 개인데도요. 그래서 파일 한 개씩, 위치별로 나눠 쟀습니다.",
          {
            type: "code",
            language: "text",
            caption: "파일 한 개 읽기 시간: 이 표 하나가 모든 걸 설명했다",
            code: "콜드 node_modules 파일 (작은 .d.ts)  : 2871 ms   <-- !!\n같은 파일 즉시 재읽기 (웜)            :    0.0 ms\n프로젝트 루트 package.json           :    0.3 ms\n/tmp 에 방금 만든 새 파일             :    0.1 ms"
          },
          "node_modules의 파일은 처음 읽을 때 2.9초가 걸렸고, 같은 파일을 다시 읽으면 바로 끝났습니다. 프로젝트 루트의 package.json이나 /tmp에 새로 만든 파일은 처음부터 빨랐습니다. 디스크 전체가 느린 게 아니라 node_modules 안에서 아직 한 번도 읽지 않은 파일만 느렸습니다. electron-builder가 그런 파일 수만 개를 스레드 4개짜리 풀로 복사하니 끝나지 않는 것처럼 보였고, 처음의 52초 require도 같은 이유로 설명됩니다.",
          "남은 질문은 하나였습니다. node_modules 파일을 처음 읽을 때 2.9초 동안 무슨 일이 일어나는가."
        ]
      },
      {
        heading: "원인은 iCloud File Provider였다",
        body: [
          "처음엔 Gatekeeper 같은 보안 검사를 의심했습니다. 파일마다 com.apple.provenance 속성이 붙어 있었기 때문입니다. 하지만 이 속성을 지워도 소용없었고, 새로 만든 파일에도 똑같이 붙어 있는데 그쪽은 빨랐습니다. 그래서 이 파일들이 로컬에 실제로 있기는 한지 의심하기 시작했습니다.",
          "프로젝트 경로는 /Users/eunsik/Desktop/Dev/... 였습니다. macOS에는 데스크톱과 문서 폴더를 iCloud로 동기화하는 기능이 있고, 프로젝트가 Desktop 아래에 있으면 통째로 iCloud Drive에 동기화됩니다. 동기화 데몬들의 CPU 사용량을 확인했습니다.",
          {
            type: "code",
            language: "text",
            caption: "iCloud 동기화 데몬들이 폭주하고 있었다",
            code: "fileproviderd   CPU 91.4%   (iCloud File Provider)\ncloudd          CPU 59.4%\nbird            CPU  9.3%   (iCloud Drive)\n\nnode_modules 표본 2000개 중 1304개(65%) = 디스크 점유 0KB\n=> 파일 본체가 로컬에 없는 'dataless' 상태"
          },
          "node_modules에서 표본 2000개를 보니 1304개(65%)가 디스크를 0KB 차지하고 있었습니다. 파일 본체가 로컬에 없는 dataless 상태로 판단했습니다. iCloud의 'Mac 저장 공간 최적화'는 디스크가 부족하면 잘 안 쓰는 파일의 본체를 클라우드로 올리고 로컬에는 0KB짜리 플레이스홀더만 남깁니다. 이런 파일을 읽으려 하면 OS가 fileproviderd를 통해 iCloud에서 파일을 하나씩 내려받아야 하고, 그게 파일당 약 2.9초였습니다. 한 번 받은 파일은 로컬에 남으니 두 번째 읽기는 바로 끝났습니다.",
          "앞에서 본 증상이 이것으로 다 설명됐습니다. 52초 걸린 첫 require, kevent에서 기다리던 스택, 닫히지 않고 쌓이던 fd, 33KB/s 복사 속도, 8초와 3초를 오가던 get-intrinsic 로딩까지 모두 파일이 내려받아지기를 기다리는 시간이었습니다."
        ]
      },
      {
        heading: "강제로 내려받아도 줄지 않았다",
        body: [
          "그럼 다 내려받으면 되지 않을까 싶었습니다. iCloud에는 파일을 강제로 내려받는 명령(brctl download)이 있습니다. node_modules에 걸고 dataless 파일 개수를 지켜봤는데, 줄기는커녕 525 → 531 → 773으로 늘었습니다.",
          "당시 볼륨은 86% 차 있었습니다(여유 29GB). 개수가 늘어난 건 측정한 사실이고, 그 이유는 추론입니다. 저장 공간 최적화가 한쪽에서 파일을 받는 동안 다른 쪽에서 공간을 확보하려고 다시 파일을 비우고, 같은 폴더 안에서 받는 속도보다 비우는 속도가 빨랐던 것으로 보였습니다. 이유가 무엇이든 node_modules를 이 위치(iCloud 동기화 + 꽉 찬 디스크)에서 끌어올 게 아니라 동기화되지 않는 곳으로 옮겨야 한다고 판단했습니다."
        ]
      },
      {
        heading: "동기화 바깥에서 새로 설치",
        body: [
          "dataless 상태의 node_modules를 클라우드에서 힘들게 받아 올 필요는 없었습니다. node_modules는 어차피 npm 레지스트리에서 다시 받을 수 있습니다. 그래서 소스만 동기화되지 않는 경로로 복사하고 거기서 npm install을 새로 했습니다. 위치는 iCloud 동기화 대상이 아닌 ~/Downloads로 정했습니다.",
          {
            type: "code",
            language: "bash",
            caption: "핵심 조치: 소스만 옮겨 비동기화 위치에서 새로 설치",
            code: "# 1) 소스만 복사 (무거운 node_modules / dist 는 제외)\nrsync -a --exclude node_modules --exclude dist --exclude .next \\\n  ~/Desktop/Dev/useongu/app/ ~/Downloads/useongu-build/\n\n# 2) 비동기화 위치에서 의존성 새로 설치 (레지스트리에서, 로컬에만 남음)\ncd ~/Downloads/useongu-build\nnpm install\n\n# 3) 패키징\nnpm run build:mac"
          },
          "결과는 바로 수치로 확인했습니다. 새로 설치한 node_modules는 표본 1000개 중 dataless가 1개뿐이었고, 콜드 파일 읽기는 2871ms에서 0.8ms로 떨어졌습니다. 빌드를 돌리니 복사 속도가 12KB/s에서 17MB/s로 약 1400배 빨라졌고, 막혀 있던 패키징 단계를 15초 만에 통과했습니다. 비교 기준인 12KB/s는 Spotlight를 끈 뒤 원래 위치에서 잰 값입니다. 앞에서 본 33KB/s는 그보다 먼저 dist 증가량으로 계산한 값입니다.",
          {
            type: "code",
            language: "text",
            caption: "before / after: 같은 코드, 다른 위치",
            code: "                        iCloud(Desktop)     비동기화(Downloads)\n콜드 파일 읽기            2871 ms             0.8 ms\n복사 처리량              ~12 KB/s            ~17 MB/s\nnode_modules dataless    65%                 0.1%\n패키징                   사실상 무한          정상 통과"
          },
          "코드 서명까지 끝난 120MB짜리 .dmg가 나왔고 무결성 검증(hdiutil verify: checksum VALID)도 통과했습니다. 원본 프로젝트는 그대로 두고 빌드는 복사본에서 마쳤습니다."
        ]
      },
      {
        heading: "배운 점",
        body: [
          "출력이 없다고 멈춘 것은 아니었습니다. 30초 타임아웃을 90초로 늘려 끝까지 기다려 본 것이 출발점이었습니다. 이제는 무한 대기처럼 보이면 프로세스를 죽이기 전에 한 번은 끝까지 기다려 보고, CPU가 도는지(루프) 안 도는지(I/O 대기)부터 확인합니다.",
          "버전, asar, Spotlight는 모두 합리적인 의심이었지만 셋 다 빗나갔습니다. 추측만으로 고치기 시작했다면 하나하나에 한참을 썼을 겁니다. 가설마다 바로 측정해서 지웠기 때문에 세 번 만에 electron-builder라는 층위를 떠나 파일 한 개의 읽기 시간을 재 볼 수 있었고, 그 측정 하나가 나머지 증상을 설명했습니다.",
          "실무 쪽으로는 개발 프로젝트를 iCloud로 동기화되는 Desktop이나 Documents 아래에 두지 않기로 했습니다. node_modules처럼 파일이 수만 개인 폴더가 동기화 대상이 되면 빌드 도구가 정상이어도 멈춘 것처럼 보입니다. 동기화 데몬이 CPU를 잡아먹고, 디스크가 차면 파일 본체가 로컬에서 비워질 수도 있습니다. 앞으로는 ~/Dev나 ~/Downloads처럼 동기화되지 않는 경로에서만 개발합니다."
        ]
      }
    ]
  },
  {
    slug: "responsive-portfolio-refinement",
    number: "06",
    title: "90% 줌이 필요했던 포트폴리오, 화면 크기별로 다시 맞추기",
    excerpt: "100% 배율에서는 화면이 잘리고 90%로 줄여야 맞는다는 피드백을 받고 고정 줌을 없앤 뒤 낮은 화면·모바일 레이아웃을 다시 잡았습니다. About 점 네비게이션과 블로그 탭도 함께 손봤습니다.",
    date: "2026.06.03.",
    tags: [
      "Responsive",
      "Optimization",
      "Portfolio"
    ],
    category: "dev",
    tone: "blue",
    mark: "RS",
    readTime: "4 min read",
    lead: "내 모니터에서는 괜찮던 화면이 친구 화면에서는 100% 배율로 보면 잘리고 90%로 줄여야 딱 맞는다는 피드백을 받았습니다. 이번 수정은 그 차이를 줄이는 작업이었습니다.",
    sections: [
      {
        heading: "100%에서는 잘리고 90%에서는 맞는 화면",
        body: [
          "이번 수정은 내가 혼자 찾은 문제가 아니라 포트폴리오를 봐 준 친구의 피드백에서 시작됐습니다. 가장 먼저 걸린 건 해상도였습니다. 브라우저 배율 100%로 보면 화면이 잘리고 90%로 줄여야 딱 맞는다는 말이었습니다.",
          {
            type: "code",
            language: "text",
            caption: "해상도 문제를 직접 알게 된 문장",
            code: "이거 화면크기 달라서 잘리나 ? 100으로 보면 잘리는데 ... 90으로 보면 딱 맞아 ㅠㅠ"
          },
          "같은 메모에는 다른 이야기도 있었습니다. 화면 분위기나 블로그 인덱스처럼 의도한 부분은 잘 전달됐고, About 페이지에서는 아래로 스크롤할 수 있는지 몰랐다는 말이 있었습니다.",
          {
            type: "code",
            language: "text",
            caption: "받았던 피드백 메모",
            code: "정말 UI 쫀득하고 조타. 대기업홈페이지같아\n블로그 차례 나누어져서 인덱스 있는 게 정말 너무 세심하고 감동적이라 조앗다.\n\n개발 회고록 쓸 거면 갠홈에만 백업하지 말고 velog나 티스토리나,,, 디스콰이엇 같은 곳에도 글 함께 백업하면좋긴할듯 (나도블로그 전~혀안쓰지만, 암튼 기왕 쓸 거라면.)\n첨에 어바웃페이지에서 스크롤 내려가는 건지 몰랏어 다른 페이지들처럼 쩜 쩜 쩜 쩜 잇으면 조을 것 같다"
          },
          "좋았다는 말은 그대로 가져가고, 불편했다는 말은 바로 고치기로 했습니다. 아래 작업은 고정 줌 제거, 낮은 화면 대응, 모바일 스크롤 순서로 정리했습니다."
        ]
      },
      {
        heading: "고정 90% 줌을 없애기까지",
        body: [
          "먼저 본 곳은 전체 페이지를 감싸는 PageScaleWrapper였습니다. 콘텐츠 전체에 zoom: 0.9가 고정으로 들어가 있었습니다. 내 화면에서는 이 값으로 안정적으로 보였지만 값이 하나로 고정돼 있으니 해상도가 다른 화면에서는 기준이 흐려질 수 있었습니다.",
          "그래서 고정 줌을 없애고 --global-scale을 화면 폭과 높이로 계산하려고 했습니다. 기준은 폭 1600px, 헤더를 뺀 높이 812px이고, 화면이 이보다 작을 때만 0.84에서 1 사이로 줄이는 식이었습니다.",
          {
            type: "code",
            language: "css",
            caption: "처음 넣었던 전역 스케일 식. 실제로는 한 번도 작동하지 않았다",
            code: ":root {\n  --global-scale: clamp(\n    0.84,\n    min(calc(100vw / 1600), calc((100svh - var(--header-height)) / 812)),\n    1\n  );\n}\n\n@media (max-width: 640px) {\n  :root {\n    --global-scale: 1;\n  }\n}"
          },
          "나중에 다시 확인해 보니 이 식은 무효였습니다. calc(100vw / 1600)은 숫자가 아니라 길이라서, 숫자와 길이를 섞은 clamp() 전체가 무효가 되고 zoom은 늘 1이었습니다. 화면을 실제로 바로잡은 건 고정 zoom: 0.9를 없앤 것과 아래에 적은 페이지별 조정이었습니다.",
          "길이를 길이로 나눠 숫자를 얻는 tan(atan2(100vw, 1600px))로 식을 고쳐 축소를 켜 봤습니다. 그랬더니 1366×768에서 헤더 높이만큼 띄운 본문 여백까지 0.84배로 줄어 제목이 헤더 밑으로 들어갔습니다. 사이트는 이미 축소 없이도 맞춰져 있었으니 전역 스케일 코드는 지웠습니다. 큰 타이포그래피와 패널형 화면이 많은 사이트에서는 전체를 한꺼번에 줄이기보다 컴포넌트마다 제자리에서 반응하게 두는 편이 안정적이었습니다."
        ]
      },
      {
        heading: "프로젝트 화면을 낮은 높이에 맞추기",
        body: [
          "Projects 페이지는 큰 제목, 큰 이미지, 오른쪽 설명이 한 화면에 함께 들어가야 합니다. 그래서 세로가 낮은 노트북 화면에서 가장 먼저 답답해질 수 있는 페이지였습니다. title padding, preview 높이, meta 간격을 svh 기준으로 줄여 낮은 화면에서도 같은 비율감이 유지되도록 조정했습니다.",
          "vh 대신 svh를 쓴 데도 이유가 있습니다. 모바일 브라우저에서는 주소창이 나타났다 사라지면서 실제로 보이는 높이가 달라지기 때문에 vh 기준 레이아웃이 생각보다 불안정할 수 있습니다. svh는 주소창 같은 브라우저 UI가 펼쳐진 상태의 작은 viewport 높이를 기준으로 삼습니다. 그래서 한 화면을 꽉 채워야 하는 패널형 화면에서 값이 덜 흔들립니다.",
          "모바일에서는 강제 패널 전환보다 자연 스크롤이 더 편했습니다. 그래서 PanelPager는 900px 이하에서 일반 스크롤로 바꾸고, Projects는 하단 점 네비게이션으로 프로젝트를 넘기게 했습니다. 데스크톱은 한 장씩 넘겨 보는 전시형 화면으로, 모바일은 읽기 쉬운 세로 흐름으로 나눈 셈입니다."
        ]
      },
      {
        heading: "스크롤 신호와 블로그 구조",
        body: [
          "About 페이지는 첫 화면만 봐서는 아래로 더 내려갈 수 있는지 알기 어렵다는 피드백이 있었습니다. 그래서 Projects에서 쓰던 점 네비게이션을 About에도 똑같이 붙였습니다. 새 신호를 만들기보다 사이트 안에 이미 있는 신호를 재사용하는 쪽을 골랐습니다.",
          "블로그 상세의 Index도 다시 정리했습니다. 이전에는 GSAP으로 왼쪽 인덱스 위치를 계산해 따라오게 했는데, 해상도마다 안정적으로 보이게 하려면 CSS sticky가 더 믿을 만하다고 판단했습니다. 그래서 위치는 sticky에 맡기고 현재 섹션을 표시하는 활성화 로직만 남겼습니다.",
          "화면 비율과는 별개로 블로그에 All, Dev Notes, Daily 탭도 추가했습니다. 개발 회고를 담으면서 개인 블로그처럼 일상 기록도 남길 수 있으면 좋겠다는 피드백을 받아들였습니다. Dev Notes에는 구현과 회고를, Daily에는 생활과 생각을 남깁니다."
        ]
      },
      {
        heading: "이번 작업에서 남긴 기준",
        body: [
          "내 모니터에서 딱 맞던 페이지가 친구 화면에서는 100% 배율에서 잘렸습니다. 보기 좋은 화면을 만드는 것만으로는 부족하고 다른 사람의 노트북과 모바일에서도 의도대로 보이는지 확인해야 한다는 걸 이번에 다시 배웠습니다.",
          "앞으로 새 섹션을 만들 때는 1440px 데스크톱, 1366px 노트북, 390px 모바일을 기본 확인 기준으로 두려고 합니다. 큰 타이포그래피는 clamp로 제한하고, 화면 높이에 민감한 패널은 svh 기준으로 먼저 계산하고, 모바일에서는 스케일을 줄이는 대신 레이아웃을 바꿔 해결하는 방향을 지키고 싶습니다.",
          "아직 다듬을 부분은 많지만, 이번 수정으로 사이트가 다른 사람의 화면을 조금 더 챙기게 됐습니다. 내 모니터에서든 보는 사람의 화면에서든 같은 모습으로 보이는 포트폴리오를 계속 만들어 가려고 합니다."
        ]
      }
    ]
  },
  {
    slug: "custom-cursor-follower",
    number: "04",
    title: "점과 링의 속도를 나눠 만든 커스텀 커서",
    excerpt: "점과 링 두 겹으로 만든 커서 팔로워입니다. 두 요소의 lerp 계수를 0.4와 0.16으로 나누고 링과 마우스 사이 거리에 따라 링이 늘어나게 한 뒤, 호버와 클릭 반응을 GSAP으로 다듬었습니다.",
    date: "2026.06.02.",
    tags: [
      "GSAP",
      "Interaction",
      "UI"
    ],
    category: "dev",
    tone: "green",
    mark: "CR",
    readTime: "3 min read",
    lead: "포트폴리오 전체에 공통으로 깔리는 작은 레이어 하나가 사이트의 인상을 생각보다 많이 바꾼다는 걸 이번 커서 작업에서 확실히 느꼈습니다.",
    sections: [
      {
        heading: "왜 커서부터 손댔는가",
        body: [
          "처음에는 커스텀 커서가 꼭 필요하다고 생각하지 않았습니다. 페이지마다 레이아웃과 애니메이션만 잘 맞추면 충분할 거라고 봤거든요. 그런데 검정과 흰색, 연두 포인트로 통일한 화면 위에서 기본 커서만 사이트의 색을 따르지 않아 점점 더 튀어 보였습니다. 그래서 커서도 사이트 디자인 안으로 들여오기로 했습니다.",
          "CursorFollower는 AppProviders 최상단에 두어 모든 페이지가 같은 커서를 쓰게 했습니다. 구조는 단순합니다. 40px짜리 링 하나와 8px짜리 점 하나입니다. 링 테두리와 점에 같은 포인트 컬러 #97c42f를 써서 브랜드 톤을 맞췄습니다.",
          "처음에는 점과 링이 같은 속도로 움직였는데 그러면 원 두 개가 겹쳐 다니는 수준에 그쳤습니다. 그래서 lerp 계수를 점은 0.4, 링은 0.16으로 나눴습니다. 매 프레임 마우스까지 남은 거리 중 점은 40%, 링은 16%만 다가가기 때문에 점은 거의 바로 붙고 링은 한 박자 늦게 따라옵니다. 반응 속도를 다르게 두고 나서야 '따라온다'는 표현이 커서에 들어맞았습니다.",
          {
            type: "code",
            language: "typescript",
            caption: "tick: 매 프레임 lerp + squash & stretch",
            code: "const tick = () => {\n  dotPos.x += (mouse.x - dotPos.x) * 0.4;\n  dotPos.y += (mouse.y - dotPos.y) * 0.4;\n\n  ringPos.x += (mouse.x - ringPos.x) * 0.16;\n  ringPos.y += (mouse.y - ringPos.y) * 0.16;\n\n  const dx = mouse.x - ringPos.x;\n  const dy = mouse.y - ringPos.y;\n  const dist = Math.hypot(dx, dy);\n  const stretch = clamp(dist / 90);\n  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;\n\n  setDot({ x: dotPos.x, y: dotPos.y });\n  setRing({\n    x: ringPos.x,\n    y: ringPos.y,\n    rotation: angle,\n    scaleX: base * (1 + stretch),\n    scaleY: base * (1 - stretch * 0.7),\n  });\n};"
          },
          "링과 점의 색이 같아서 움직일 때는 둘 사이 간격이 벌어졌다 좁혀지는 모습만 눈에 들어옵니다. 화려한 효과를 더하지 않아도 이 간격 변화만으로 시선이 커서를 따라갔습니다."
        ]
      },
      {
        heading: "링을 늘이고 누르는 디테일",
        body: [
          "이 커서에서 제일 마음에 드는 부분은 squash & stretch입니다. 링과 마우스 사이 거리를 구해서 멀수록 링이 가로로 늘고 세로로 살짝 눌리게 했습니다. 링은 늦게 따라오므로 마우스를 빠르게 움직일수록 이 거리가 벌어집니다. 그래서 속도에 반응하는 것처럼 보이지만 계산에 쓰는 값은 속도가 아니라 거리입니다.",
          "코드의 clamp는 gsap.utils.clamp(0, 0.42)로 만든 함수입니다. dist / 90 값이 0.42를 넘지 않게 막아 링이 과하게 찢어지지 않게 했고, 이동 방향에 맞춰 rotation도 같이 줬습니다. 마우스가 멈추면 거리가 줄어들면서 링도 다시 원형으로 돌아옵니다.",
          "이 효과는 매 프레임 거리와 방향을 다시 계산해야 해서 GSAP ticker 안에서 처리했습니다. 코드의 setDot과 setRing은 gsap.quickSetter로 만든 함수이고, x, y, rotation, scaleX, scaleY 값을 매 프레임 직접 밀어 넣습니다.",
          "호버 상태도 따로 만들었습니다. a, button, [data-cursor=\"hover\"] 위에 올라가면 링 안쪽이 옅은 연두로 채워지고 점은 scale 0으로 사라집니다. 링만 남으면 누를 수 있는 곳이라는 신호가 더 분명해집니다. ease는 back.out(3)과 back.in(2)를 써서 튀어나오고 들어가는 탄성을 조금 남겼습니다.",
          "클릭할 때는 mod.press 값을 0.75까지 줄여 링 전체가 살짝 눌리게 하고, mouseup에서는 elastic.out(1, 0.4)로 다시 튀어 오르게 했습니다. 처음 버전에는 호버 반응만 있었습니다. 클릭 반응까지 넣고 나서야 클릭했다는 감각이 분명해졌습니다."
        ]
      },
      {
        heading: "커서를 꺼야 할 때",
        body: [
          "커서를 예쁘게 만드는 것만큼 언제 꺼야 하는지도 중요했습니다. @media (hover: none)과 prefers-reduced-motion: reduce에서는 CursorFollower 자체를 display: none으로 숨기고, JS에서도 같은 조건이면 early return 합니다. 터치 기기나 모션에 민감한 사용자에게까지 필요 없는 레이어를 얹고 싶지 않았습니다.",
          "데스크톱에서는 document.documentElement.style.cursor = \"none\"으로 기본 커서를 숨깁니다. 대신 pointer-events: none인 링과 점만 fixed로 띄워 클릭이나 스크롤을 방해하지 않게 했습니다. z-index 9999로 최상단에 두되 이벤트는 전부 아래로 통과시키는 구조입니다.",
          "창 밖으로 나가면 opacity를 0으로 내리고, 다시 들어오면 서서히 나타나게 했습니다. 첫 mousemove에서는 ringPos와 dotPos를 현재 마우스 좌표로 맞춰서 커서가 엉뚱한 위치에서 갑자기 튀어나오는 현상도 막았습니다. 작은 처리지만 이것 덕분에 커서가 처음부터 그 자리에 있던 것처럼 보입니다.",
          "코드는 180줄 남짓인데 ticker와 lerp, 거리에 따른 squash & stretch, 호버와 클릭 반응이 모두 들어 있습니다. 나는 즉각 반응하고 쫀득하되 과하지 않은 움직임을 좋아하는데, 그 감각이 가장 잘 드러난 컴포넌트가 이 커서입니다. 어디서 커서가 반응해야 하는지는 페이지마다 data-cursor=\"hover\"를 붙여 가며 계속 다듬어 볼 생각입니다."
        ]
      }
    ]
  },
  {
    slug: "fullscreen-project-panel",
    number: "01",
    title: "풀스크린 프로젝트 패널, 순차 전환을 동시 전환으로 바꾸기",
    excerpt: "카드 목록 대신 한 화면에 프로젝트 하나를 보여 주는 패널을 만들면서 이미지와 설명의 비율을 정하고, 차례로 실행하던 GSAP 전환을 같은 시점에 시작하도록 바꾼 기록입니다.",
    date: "2026.06.02.",
    tags: [
      "Next.js",
      "GSAP",
      "UI"
    ],
    category: "dev",
    tone: "blue",
    mark: "UI",
    readTime: "1 min read",
    lead: "포트폴리오의 프로젝트 페이지는 정보 목록이면서 내가 화면을 어떻게 다루는지 보여 주는 페이지이기도 하다고 생각했습니다.",
    sections: [
      {
        heading: "카드 목록 대신 한 화면에 하나씩",
        body: [
          "처음에는 프로젝트 카드를 나열하는 방식으로도 충분하다고 생각했습니다. 하지만 카드 목록으로는 보는 사람을 프로젝트 하나에 집중시키기 어려웠습니다. 프로젝트 페이지는 포트폴리오에서 오래 머물 거라고 봤기 때문에 스크롤할 때마다 프로젝트 하나가 화면을 채우게 만들고 싶었습니다.",
          "그래서 프리뷰 이미지가 화면의 큰 면적을 차지하고 설명은 오른쪽 영역에 따로 두었습니다. 보여 줄 정보는 적지 않았지만 한 번에 하나씩만 보이게 하고 싶었습니다. 카드는 금방 만들 수 있었는데 프로젝트 하나를 보고 다음 프로젝트로 넘어가는 순간까지 설계하려니 정해야 할 것이 훨씬 많았습니다.",
          "이미지를 크게 쓰기로 한 뒤에는 설명 영역의 비율이 계속 문제였습니다. 이미지가 너무 크면 텍스트가 부속처럼 보였고, 텍스트가 너무 강하면 프로젝트의 첫인상이 약해졌습니다. 결국 왼쪽 이미지는 결과물을 보여 주는 역할만, 오른쪽 텍스트는 설명하는 역할만 맡기는 쪽이 가장 안정적이었습니다.",
          "처음 만든 버전은 장식이 꽤 많았습니다. 배경에 그림자처럼 깔린 텍스트, 강조선을 닮은 그라데이션, 오른쪽 원형 라인 같은 것들이었는데 막상 화면에 올려 보니 프로젝트보다 장식이 먼저 보였습니다. 포트폴리오에서는 내가 만든 결과물이 주인공이어야 해서 장식은 계속 덜어 냈습니다."
        ]
      },
      {
        heading: "순차 전환이 늦게 느껴진 이유",
        body: [
          "GSAP 전환을 넣으면서 가장 많이 조정한 것은 속도였습니다. 애니메이션이 보기 좋아도 다음 콘텐츠가 늦게 바뀌면 사용자는 기다린다고 느낍니다.",
          "처음에는 제목이 먼저 움직이고, 그다음 이미지가 바뀌고, 마지막에 설명이 따라오는 순서로 타임라인을 짰습니다. 머릿속에서는 영화 같은 연출이었지만 실제로 스크롤하며 보니 단계마다 한 박자씩 늦었습니다. 특히 오른쪽 설명이 늦게 바뀌는 순간에는 화면이 내 입력을 바로 받지 않는 것처럼 느껴졌습니다.",
          "그래서 순차 실행을 버리고 제목의 작은 움직임, 이미지 크로스페이드, 설명 텍스트 전환이 같은 시점에 시작되도록 타임라인을 겹쳤습니다. 이전 이미지가 사라지는 동안 다음 이미지가 들어오고 텍스트도 거의 동시에 바뀝니다. 사용자는 여러 애니메이션을 따로 보지 않고 하나의 상태 변화로 받아들이기 때문에 구현도 그 감각에 맞춰야 했습니다.",
          "GSAP을 쓰면 많은 요소를 쉽게 움직일 수 있어서 오히려 어디서 멈출지 판단하는 게 중요했습니다. 모든 요소를 움직이니 화면이 풍성해지기보다 읽기 어려워졌습니다. 이 페이지에서는 모션을 화면이 어느 방향으로 넘어가는지 알려 주는 정도로만 남겼습니다."
        ]
      },
      {
        heading: "남겨둔 기준",
        body: [
          "이 페이지를 만들며 기준이 몇 가지 생겼습니다. 큰 글자는 정말 큰 역할을 할 때만 쓰고, 포인트 컬러는 시선이 필요한 곳에만 둡니다. 애니메이션은 사용자의 입력과 거의 동시에 반응해야 합니다. 마지막 기준은 순차 전환을 동시 전환으로 바꾸면서 얻었습니다.",
          "앞으로 포트폴리오를 고칠 때도 그 움직임이 무언가를 알려 주는지 먼저 보고, 그다음에 디테일을 더하려고 합니다.",
          "결과를 빨리 확인하는 것도 중요했습니다. 코드에서는 괜찮아 보이던 수치도 실제 브라우저에서 보면 비율이 쉽게 틀어졌습니다. 이런 감각적인 화면은 컴포넌트 단위로만 판단하면 놓치는 게 많았습니다.",
          "아직 완성이라기보다 기준을 다듬는 중입니다. 그래도 이 페이지를 만들고 나서 내가 좋아하는 화면이 어떤 쪽인지 조금 더 알게 됐습니다. 정보는 명확하고, 움직임은 가볍고, 장식은 결과물을 가리지 않는 화면입니다."
        ]
      }
    ]
  },
  {
    slug: "gsap-motion-rhythm",
    number: "02",
    title: "GSAP 모션, 얼마나 움직여야 할까",
    excerpt: "포트폴리오에 GSAP을 쓰면서 모션의 양보다 시작 시점과 순서가 더 중요하다는 걸 배운 기록입니다. 타임라인을 겹쳐 입력 직후 반응하게 고친 과정과 페이지별 모션 기준을 정리했습니다.",
    date: "2026.06.01.",
    tags: [
      "GSAP",
      "Interaction"
    ],
    category: "dev",
    tone: "green",
    mark: "AN",
    readTime: "2 min read",
    lead: "애니메이션을 넣는 일은 쉽지만 리듬을 맞추는 일은 생각보다 어렵습니다. 포트폴리오에서는 움직임 하나하나가 나를 설명하는 방식이 되기 때문에 더 신경이 쓰였습니다.",
    sections: [
      {
        heading: "움직임이 읽기를 방해할 때",
        body: [
          "처음에는 요소가 등장할 때마다 조금씩 움직이면 화면이 풍성해진다고 생각했습니다. 그런데 실제로 보니 움직임이 많을수록 사용자가 읽어야 할 정보에서 시선을 빼앗았습니다.",
          "페이지마다 차이가 뚜렷했습니다. Contact 페이지의 SendMail 영역은 터미널 컨셉이라 글자가 타이핑되는 애니메이션이 잘 어울렸습니다. 사용자는 버튼을 보기 전에 이미 명령어가 입력되는 장면을 떠올리게 됩니다. Blog 페이지는 글을 읽는 흐름이 중요해서 튀는 모션이 오히려 컨셉과 맞지 않았습니다.",
          "같은 GSAP이어도 페이지마다 쓰임이 달라야 했습니다. 어떤 곳은 요소가 들어오는 순간이 눈에 띄어야 했고, 어떤 곳은 거의 느껴지지 않을 만큼 부드럽게 바뀌어야 했습니다.",
          "그래서 지금은 화면 상태가 바뀌는 순간과 사용자의 시선이 다른 곳으로 옮겨가야 하는 순간에만 모션을 남깁니다. 갑자기 나타나는 것보다 왜 나타났는지가 전해지는 편이 중요했습니다."
        ]
      },
      {
        heading: "딜레이보다 즉시성",
        body: [
          "처음에는 딜레이를 주면 더 고급스러워 보일 거라고 생각했습니다. 요소가 순서대로 들어오면 화면이 정돈되는 느낌이 있었기 때문입니다.",
          "하지만 실제로 써 보니 그 딜레이가 곧 기다림이었습니다. 스크롤이나 클릭 뒤에 1초 가까운 공백이 생기면 모션이 아무리 부드러워도 느리게 느껴졌습니다. 클릭했는데 반응이 늦고 스크롤했는데 내용이 한 박자 늦게 바뀌니, 애니메이션을 감상하기 전에 답답함이 먼저 들었습니다.",
          "최근 프로젝트 페이지를 고치면서 이 부분을 바꿨습니다. 여러 요소가 앞의 애니메이션이 끝나기를 차례로 기다리던 타임라인을, 상태 변화가 한꺼번에 시작되도록 겹쳐 배치했습니다. 그 뒤로 화면이 훨씬 가볍게 반응했습니다. 사용자는 타임라인의 순서를 알 필요가 없고, 입력하자마자 화면이 바뀌기 시작하는 것만 보면 됩니다.",
          "지금은 입력 직후 첫 변화가 바로 일어나는지를 가장 먼저 확인합니다. 전체 애니메이션이 0.6초 걸리더라도 첫 0.1초 안에 무언가 움직이면 훨씬 빠르게 느껴졌습니다. 코드로 보면 작은 수치 차이인데 화면에서는 꽤 크게 다가왔습니다."
        ]
      },
      {
        heading: "내가 좋아하는 리듬",
        body: [
          "짧게 들어오고, 잠깐 머무르고, 다음 정보로 자연스럽게 이어지는 리듬을 좋아합니다. 과시하기보다 화면의 순서를 살짝 알려주는 움직임입니다.",
          "요소가 위에서 아래로 내려오는지, 왼쪽에서 오른쪽으로 밀려오는지, 작게 커지는지에 따라 사용자가 다음에 볼 위치가 달라집니다. 화면의 흐름은 이런 작은 방향 차이에서 생겼습니다.",
          "이번 포트폴리오는 검정과 흰색을 많이 써서 모션이 더 잘 보였습니다. 색이 차분할수록 움직임 하나가 강하게 느껴졌고, 그만큼 더 절제해야 했습니다. 연두색 포인트도 조금만 써도 충분히 강해서 꼭 필요한 곳에만 남겼습니다.",
          "화려한 효과보다 방금 화면이 왜 바뀌었는지 바로 알아차리게 해 주는 모션을 계속 연습하려고 합니다. 다음에는 블로그에서 사용자가 읽고 있는 섹션에 맞춰 인덱스가 조용히 반응하는 모션을 만들어 보고 싶습니다."
        ]
      }
    ]
  },
  {
    slug: "emotion-component-tone",
    number: "03",
    title: "페이지마다 다른 포트폴리오, Emotion으로 결 맞추기",
    excerpt: "About, Projects, Contact, Blog의 역할은 살리면서 타이포그래피, 간격, 색상 규칙을 공유한 과정과 공통 컴포넌트 추상화를 미룬 이유를 정리했습니다.",
    date: "2026.06.01.",
    tags: [
      "Emotion",
      "Frontend"
    ],
    category: "dev",
    tone: "mono",
    mark: "CS",
    readTime: "2 min read",
    lead: "페이지마다 목적이 달라도 사용자는 하나의 사이트를 보고 있습니다. 그래서 컴포넌트 스타일에 반복해서 지킬 기준이 필요했습니다.",
    sections: [
      {
        heading: "반복되는 기준 만들기",
        body: [
          "처음에는 페이지마다 필요한 스타일을 그때그때 만들었습니다. About은 소개 페이지라 정적으로, Projects는 전시 페이지라 강한 대비로, Contact는 터미널 컨셉으로 접근했습니다. 그런데 페이지가 늘어날수록 서로 다른 사이트처럼 보이지 않게 하는 일이 더 중요해졌습니다.",
          "그래서 가장 자주 반복되는 기준부터 정했습니다. 타이틀은 크고 굵게, 본문은 충분히 얇게, 검정과 흰색의 대비는 선명하게, 포인트 컬러는 연두색 하나로 제한했습니다. 이 기준(굵은 타이틀, 얇은 본문, 흑백 대비, 제한된 포인트 컬러)이 페이지마다 반복되니 구조가 달라도 한 사이트로 읽혔습니다. 새 섹션을 만들 때도 어디까지 튀어도 되는지 판단하기 쉬워졌습니다.",
          "Emotion으로는 styled 컴포넌트를 그 컴포넌트와 같은 파일 안에 두었습니다. 레이아웃 코드와 스타일 코드를 한 화면에서 같이 읽을 수 있어서, 이 컴포넌트가 화면에서 어떤 역할을 하는지 바로 확인할 수 있었습니다. 파일이 길어지는 단점은 있습니다. 다만 지금처럼 화면 단위로 빠르게 다듬는 단계에서는 의도를 놓치지 않는 쪽이 더 이득이었습니다."
        ]
      },
      {
        heading: "페이지마다 성격은 다르게",
        body: [
          "처음에는 통일감을 주려고 모든 페이지에 비슷한 카드와 라인을 반복하려 했습니다. 그랬더니 페이지별 목적이 흐려졌습니다.",
          "About은 소개에, Projects는 전시에, Contact는 작은 터미널 경험에 가깝습니다. Blog는 기록과 탐색의 중간쯤에 있어야 했습니다. About의 소속과 대회, 대외활동은 정보를 비교하기 쉬워야 했고 Projects는 한 프로젝트에 몰입하게 해야 했습니다. Contact에는 클릭하고 싶어지는 작은 장면이 필요했습니다.",
          "그래서 같은 카드 구조로 통일하는 대신 타이포그래피와 간격 규칙만 공유하고, 페이지별 경험은 따로 설계했습니다. 공유한 것은 컴포넌트가 아니라 방식이었습니다. 과한 장식은 덜어내고, 글자와 여백으로 화면을 잡고, 필요한 순간에만 강한 대비를 씁니다. 이 방식만 지키면 레이아웃이 달라도 하나의 포트폴리오처럼 보였습니다.",
          "Blog를 만들 때도 이 기준을 다시 따져 봤습니다. velog처럼 글이 읽기 쉬워야 하지만 완전히 평범한 리스트가 되면 포트폴리오 분위기와 멀어졌습니다. 그래서 큰 아카이브 라인, 굵은 제목, 원형 썸네일로 사이트의 톤을 남기고 글 자체는 편하게 읽히도록 만들었습니다."
        ]
      },
      {
        heading: "추상화를 미룬 이유",
        body: [
          "작업하면서 추상화를 너무 빨리 하면 오히려 화면을 고치기 어려워진다는 걸 느꼈습니다. 디자인이 아직 바뀌는 중에는 공통 컴포넌트를 먼저 만들기보다 각 페이지에 맞는 모양을 충분히 찾는 편이 나았습니다. 화면을 만들고 직접 보면서 어색한 부분을 바로 고치는 사이에 스타일의 방향이 조금씩 선명해졌습니다.",
          "그렇다고 계속 이대로 둘 수는 없습니다. 버튼, 태그, 큰 제목, 섹션 라벨, 스크롤 가능한 패널은 이미 여러 번 반복되고 있습니다. 반복이 이만큼 드러났으니 이제는 이 요소들과 반복되는 타이포그래피를 작은 UI primitive로 묶으면 같은 스타일을 여러 곳에서 따로 고치는 일을 줄일 수 있을 것 같습니다."
        ]
      }
    ]
  },
  {
    slug: "daily-between-code-and-life",
    number: "05",
    title: "코드와 일상 사이의 리듬",
    excerpt: "하루를 생산성으로만 재지 않으려고 남기는 작은 기록입니다. 내 화면에서 괜찮다고 끝이 아니었던 경험과, 개발 글 옆에 일상 글을 두기로 한 이유를 적었습니다.",
    date: "2026.06.03.",
    tags: [
      "Daily",
      "Life",
      "Memo"
    ],
    category: "daily",
    tone: "mono",
    mark: "DY",
    readTime: "3 min read",
    lead: "개발을 오래 붙잡고 있으면 하루 전체가 코드가 됐는지 안 됐는지로만 기억될 때가 있습니다. 그래서 가끔은 결과보다 그날의 리듬을 적어 두고 싶어집니다.",
    sections: [
      {
        heading: "잘 되는 날과 안 되는 날",
        body: [
          "포트폴리오를 만들면서 내 모니터에서는 괜찮은데 다른 사람 화면에서는 비율이 어긋나는 일이 많았습니다. 애니메이션은 예쁘게 나왔는데, 정작 사용자는 여기서 스크롤이 되는지 모를 수도 있겠다는 생각도 들었습니다. 그럴 때마다 내가 보는 화면이 전부가 아니라는 걸 다시 배웠습니다.",
          "어떤 날은 작은 CSS 하나가 바로 맞고, 어떤 날은 같은 간격을 한 시간 넘게 만집니다. 예전에는 잘 안 풀리는 날을 그냥 실패한 날로 여겼는데 요즘은 조금 다르게 봅니다. 한 화면을 그렇게 오래 붙잡고 있었다는 건 그만큼 그 화면을 제대로 내놓고 싶었다는 뜻이기도 하니까요.",
          "그래서 요즘 기준은 느슨하지만 꾸준한 쪽입니다. 오늘 완벽하게 끝내지 못해도 어제보다 어색한 곳을 하나는 줄여 둡니다. 그 정도 속도면 지치지 않고 계속 만들 수 있다고 생각합니다."
        ]
      },
      {
        heading: "기록을 남기는 이유",
        body: [
          "개발 회고를 쓰는 이유도 비슷합니다. 잘 만든 기능을 자랑하고 싶은 마음도 있지만, 사실은 내가 어떤 생각으로 고쳤는지 잊지 않으려는 쪽이 더 큽니다. 시간이 지나면 코드보다 그때의 판단이 먼저 흐려집니다.",
          "블로그에 남겨 두면 나중에 다시 읽을 수 있습니다. 그때의 고민이 지금은 작아 보일 수도 있고, 아직도 같은 문제를 반복하고 있을 수도 있습니다. 어느 쪽이든 다시 읽으면 나를 조금 떨어져서 보게 됩니다.",
          "그래서 이 탭에 꼭 개발 글만 담고 싶지는 않습니다. 프로젝트를 만들다 든 생각, 학교와 활동 사이에서 느낀 변화, 어느 날의 작은 메모까지 남겨 두는 개인 블로그 같은 공간이면 좋겠습니다."
        ]
      },
      {
        heading: "계속 다듬는 사람",
        body: [
          "나는 한 번에 완성하는 사람보다 계속 다듬는 사람에 가까운 것 같습니다. 처음부터 답을 알고 만들기보다 만들고, 보고, 다시 고치면서 방향을 찾습니다. 가끔은 그 과정이 느려 보여도 내 화면에는 그렇게 고친 시간이 남아 있습니다.",
          "포트폴리오는 결과물만 모아 둔 페이지보다 그 사람이 무엇을 기준으로 고치는지가 보이는 곳이어야 한다고 생각합니다. 그래서 일상 기록도 이 사이트 안에 있어도 괜찮다고 느꼈습니다. 개발하는 나와 생활하는 나를 따로 떼어 놓기는 어려우니까요.",
          "이 공간에는 앞으로 거창하지 않은 글도 남기려고 합니다. 오늘 고친 한 줄이나 잘 쉬지 못한 하루 같은 것들이요. 그런 글이 쌓이면 포트폴리오에서도 만든 사람이 조금 더 보일 것 같습니다."
        ]
      }
    ]
  },
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
