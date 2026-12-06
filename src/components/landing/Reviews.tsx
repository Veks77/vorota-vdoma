import { Star } from "lucide-react";

const reviews = [
  {
    name: "Олег Ткаченко",
    role: "Приватний будинок, м. Кременчук",
    text: "Ставили відкатні ворота з автоматикою Came. Майстер приїхав, усе поміряв, підказав по фундаменту, щоб взимку не вело. За два дні вже відкривав з пульта — працює тихо, без ривків.",
    rating: 5,
  },
  {
    name: "Ірина Бондар",
    role: "Магазин, м. Кременчук",
    text: "Замовляли захисні ролети на вітрини та вхід. Порадувало, що не довелося нікого підганяти — привезли й поставили в обумовлений день, сміття за собою прибрали. Вже другий рік усе чітко.",
    rating: 5,
  },
  {
    name: "Сергій Кравченко",
    role: "Приватний будинок, с. Піщане",
    text: "Брали гаражні секційні ворота Gant і автоматику на в'їзд. Хлопці толкові, налаштували обидва пульти на одну кнопку, щоб не носити зв'язку. Ціна вийшла така, як і домовлялись на замірі.",
    rating: 5,
  },
];

export function Reviews() {
  return (
    <section id="reviews" className="py-20 sm:py-28 bg-graphite text-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-14">
          <div className="text-ember text-sm font-semibold uppercase tracking-widest mb-3">
            Відгуки клієнтів
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-balance">
            Нам довіряють тисячі українців
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <div
              key={r.name}
              className="glass rounded-2xl p-7 hover:bg-white/10 hover:-translate-y-1 transition"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="size-4 fill-ember text-ember" />
                ))}
              </div>
              <p className="text-white/85 leading-relaxed">«{r.text}»</p>
              <div className="mt-6 pt-5 border-t border-white/10 flex items-center gap-3">
                <div className="size-10 rounded-full gradient-ember grid place-items-center font-semibold text-graphite">
                  {r.name[0]}
                </div>
                <div>
                  <div className="font-semibold">{r.name}</div>
                  <div className="text-xs text-white/55">{r.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
