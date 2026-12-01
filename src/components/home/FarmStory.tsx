import Image from "next/image";

export default function FarmStory() {
  return (
    <section id="farm" className="scroll-mt-20 bg-cream py-16 sm:py-20">
      <div
        id="story"
        className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14"
      >
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5]">
          <Image
            src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80"
            alt="청송 과수원에서 사과를 살펴보는 농부"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div>
          <p className="text-sm font-semibold tracking-wide text-forest-green">
            농장 소개
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            30년, 사과 한 알에
            <br />
            진심을 담아왔습니다
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted sm:text-base">
            아침이슬 과수원은 경북 청송 해발 400m 고랭지에서 한 길만 걸어온 가족
            농장입니다. 큰 일교차가 사과의 당도를 끌어올리고, 맑은 공기와 깨끗한
            물이 과육의 아삭함을 만듭니다.
          </p>
          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            제초제를 쓰지 않는 <strong className="font-semibold text-foreground">초생재배</strong>로
            풀과 함께 키웁니다. 땅에 풀을 남겨 토양 미생물을 살리고, 화학 비료
            대신 자연 순환에 가까운 방식으로 나무를 돌봅니다. 당장은 손이 더
            가지만, 그렇게 자란 사과가 더 건강하고 맛있다는 것을 30년의
            경험으로 알고 있기 때문입니다.
          </p>
          <blockquote className="mt-8 border-l-2 border-deep-red pl-4 text-sm italic leading-relaxed text-foreground/80 sm:text-base">
            &ldquo;빨리 키우는 사과가 아니라, 제대로 익은 사과를 보냅니다.&rdquo;
            <footer className="mt-2 not-italic text-sm text-muted">
              — 김청송 농부
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
