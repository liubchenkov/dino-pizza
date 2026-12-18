import Image, { type StaticImageData } from "next/image";

import body from "../assets/mascot/body.svg";
import eyeLeft from "../assets/mascot/eye-left.svg";
import eyeRight from "../assets/mascot/eye-right.svg";
import leaf from "../assets/mascot/leaf.svg";
import mouth from "../assets/mascot/mouth.svg";
import nostrilLeft from "../assets/mascot/nostril-left.svg";
import nostrilRight from "../assets/mascot/nostril-right.svg";
import pupilLeft from "../assets/mascot/pupil-left.svg";
import pupilRight from "../assets/mascot/pupil-right.svg";
import tongue from "../assets/mascot/tongue.svg";

const mascotParts: { src: StaticImageData; className: string }[] = [
  { src: leaf, className: "inset-[0_31.97%_75.51%_33.84%]" },
  { src: body, className: "inset-[21.72%_0_0_0]" },
  { src: eyeLeft, className: "inset-[42.53%_55.22%_25.79%_8.33%]" },
  { src: eyeRight, className: "inset-[42.53%_8.37%_25.79%_55.19%]" },
  { src: pupilLeft, className: "inset-[49.77%_60.43%_30.32%_16.66%]" },
  { src: pupilRight, className: "inset-[49.77%_16.7%_30.32%_60.39%]" },
  { src: nostrilRight, className: "inset-[66.97%_44.81%_29.41%_52.06%]" },
  { src: nostrilLeft, className: "inset-[66.97%_51.06%_29.41%_45.82%]" },
  { src: mouth, className: "inset-[75.11%_35.76%_9.98%_36.45%]" },
  { src: tongue, className: "inset-[85.07%_42.27%_9.95%_42.2%]" },
];

type AuthUserAvatarProps = {
  name: string;
};

export function AuthUserAvatar({ name }: AuthUserAvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className="relative size-8 shrink-0 overflow-hidden rounded-full bg-secondary"
    >
      <span className="absolute top-[calc(50%+3.5px)] right-[4.65%] left-[3.49%] aspect-79/93 -translate-y-1/2">
        {mascotParts.map((part) => (
          <span key={part.src.src} className={`absolute ${part.className}`}>
            <Image src={part.src} alt="" fill />
          </span>
        ))}
      </span>
    </span>
  );
}
