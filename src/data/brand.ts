export const BRAND = {
  name: "부부워커 사과",
  nameShort: "부부워커",
  tagline: "부부가 함께 키운, 산지 직송 꿀사과",
  description:
    "경북 청송 해발 400m에서 부부가 함께 가꾼 15Brix 이상 고당도 사과를 당일 수확해 문 앞까지 보내드립니다.",
  region: "경북 청송군 해발 400m",
  address: "경북 청송군 주왕산면 과수원길 27",
  ceo: "부부워커 (김동현·이수진)",
  businessNo: "123-45-67890",
  mailOrderNo: "2024-경북청송-0123",
  phone: "1588-0000",
  phoneTel: "tel:1588-0000",
  email: "hello@bubuworker-apple.kr",
  emailMailto: "mailto:hello@bubuworker-apple.kr",
  hours: "평일 09:00 ~ 18:00 (점심 12:00~13:00)",
  holiday: "주말·공휴일 휴무",
  kakaoChannel: "부부워커사과",
  mark: "부",
  foundedYear: 1996,
  years: 30,
} as const;

export const SITE_NAV = [
  { href: "/farm", label: "농장소개" },
  { href: "/products", label: "사과구매" },
  { href: "/gifts", label: "선물추천" },
  { href: "/story", label: "산지이야기" },
  { href: "/journal", label: "재배일지" },
  { href: "/#reviews", label: "고객후기" },
  { href: "/order-track", label: "주문조회" },
  { href: "/support", label: "고객센터" },
] as const;
