import Image from "next/image";
import { LinkButton } from "@/components/ui/LinkButton";
import { withBasePath } from "@/config/paths";
import { whatsappEnquiry } from "@/config/site";
import { pageMetadata } from "@/config/metadata";
import s from "./Millinery.module.scss";

export const metadata = pageMetadata(
  "Millinery – The Art of Handmade Elegance",
  "Explore Fatu.E.D Designs’ handmade church hats, occasion hats and custom headwear in Sinamay, Crinoline and fabrics.",
  "/millinery",
);

const specialities = [
  "Elegant church hats",
  "Handmade occasion hats",
  "Sinamay hat designs",
  "Crinoline and fabric creations",
  "Decorative ribbon and floral details",
  "Organza and other fabric embellishments",
  "Custom-designed headwear to complement outfits",
];

const creations = [
  { src: "/images/hats/unnamed.jpg", caption: "Pink & ribbon details", alt: "Pink handmade hat with sculpted loops and pink satin ribbon edging" },
  { src: "/images/hats/unnamed (1).jpg", caption: "White & delicate details", alt: "White handmade hat with lace, translucent loops and pearl-like details" },
  { src: "/images/hats/unnamed (2).jpg", caption: "Gold & sculpted elegance", alt: "Gold handmade hat with sculpted loops and pearl-like embellishments" },
] as const;

export default function Millinery() {
  return (
    <section id="millinery" className={s.millinery} aria-labelledby="millinery-title">
      <div className={s.sectionHeading}>
        <div>
          <span className={s.eyebrow}>Fatu.E.D Designs / Millinery</span>
          <h1 id="millinery-title">Millinery – <em>The Art of Handmade Elegance</em></h1>
        </div>
      </div>
      <div className={s.millineryIntro}>
        <div>
          <p>At Fatu.E.D Designs, millinery is an expression of creativity, craftsmanship and attention to detail.</p>
          <p>With years of experience in fashion design and garment production, I specialise in creating unique handmade hats using different millinery materials, particularly Sinamay, Crinoline and fabrics.</p>
        </div>
        <div className={s.millinerySpecialities}>
          <h2>My millinery work includes:</h2>
          <ul>{specialities.map((speciality) => <li key={speciality}>{speciality}</li>)}</ul>
        </div>
      </div>
      <div className={s.millineryJourney}>
        <h2>A glimpse into my creative journey</h2>
        <p>Explore some of my previous handmade millinery creations, showcasing my passion for design, creativity and attention to detail. These photographs reflect my earlier work and form part of my fashion design journey.</p>
      </div>
      <div className={s.millineryGallery}>
        {creations.map(({ src, caption, alt }) => (
            <figure key={src}>
              <a href={withBasePath(src)} aria-label={`View full photograph: ${alt}`}>
                <Image src={withBasePath(src)} alt={alt} width={1024} height={1024} sizes="(max-width: 760px) 90vw, 30vw" loading="lazy" />
              </a>
              <figcaption>{caption}</figcaption>
            </figure>
        ))}
      </div>
      <div className={s.millineryFinish}>
        <p>Every creation reflects my love for craftsmanship, originality and elegance.</p>
        <p className={s.millinerySignature}>Fatu.E.D Designs – Your Style, Your Identity, Your Elegance.</p>
        <LinkButton href={whatsappEnquiry("Hello Fatu.E.D Designs, I would like to enquire about custom handmade millinery and headwear to complement my outfit.")}>Discuss a Millinery Design</LinkButton>
      </div>
    </section>
  );
}
