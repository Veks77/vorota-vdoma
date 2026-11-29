import afterImg from "@/assets/after.jpg";
import work1 from "@/assets/work-1.jpg";
import work2 from "@/assets/work-2.jpg";
import work3 from "@/assets/work-3.jpg";
import work5 from "@/assets/work-5.jpg";
import work6 from "@/assets/work-6.jpg";
import work7 from "@/assets/work-7.jpg";
import work8 from "@/assets/work-8.jpg";
import work9 from "@/assets/work-9.jpg";

const works = [
  { src: work1, alt: "Встановлені автоматичні ворота — об'єкт 1" },
  { src: work2, alt: "Готовий проект воріт — об'єкт 2" },
  { src: work3, alt: "Металева огорожа та ворота — об'єкт 3" },
  { src: afterImg, alt: "Фасад після встановлення воріт — об'єкт 4" },
  { src: work5, alt: "Автоматичні ворота з хвірткою — об'єкт 5" },
  { src: work6, alt: "Секційні ворота — об'єкт 6" },
  { src: work7, alt: "Захисні ролети та конструкції — об'єкт 7" },
  { src: work8, alt: "В'їзні ворота під ключ — об'єкт 8" },
  { src: work9, alt: "Монтаж автоматики — об'єкт 9" },
];

export function Works() {
  return (
    <section id="works" className="py-20 sm:py-28 bg-secondary/60">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12">
          <div className="text-ember text-sm font-semibold uppercase tracking-widest mb-3">
            Наші роботи
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-balance">
            Реальні об'єкти, які можна оцінити з першого погляду
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {works.map((work, index) => (
            <figure
              key={work.alt}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-card shadow-card"
            >
              <img
                src={work.src}
                alt={work.alt}
                width={640}
                height={480}
                loading="lazy"
                className="size-full object-cover transition duration-500 group-hover:scale-105"
              />
              <figcaption className="absolute left-4 top-4 rounded-full bg-graphite/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur">
                Робота {index + 1}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
