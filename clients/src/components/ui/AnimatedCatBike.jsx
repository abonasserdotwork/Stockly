
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import "./AnimatedCatBike.css";

const ASSET = "/assets/images/cat-bike";

export default function AnimatedCatBike() {
  const riderRef = useRef(null);
  const rearWheelRef = useRef(null);
  const frontWheelRef = useRef(null);
  const tailRef = useRef(null);

  useLayoutEffect(() => {
    const rider = riderRef.current;
    const rear = rearWheelRef.current;
    const front = frontWheelRef.current;
    const tail = tailRef.current;

    if (!rider || !rear || !front || !tail) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 641px)",
          mobile: "(max-width: 640px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { reduceMotion } = context.conditions;

          if (reduceMotion) {
            gsap.set(rider, {
              xPercent: -50,
              left: "50%",
            });
            return;
          }

          // Whole cat and bicycle travel across the screen.
          gsap.fromTo(
            rider,
            { x: () => -rider.offsetWidth - 30 },
            {
              x: () => window.innerWidth + 30,
              duration: 14,
              ease: "none",
              repeat: -1,
              repeatDelay: 0.5,
              onRepeat: () => {
                gsap.set(rider, {
                  x: -rider.offsetWidth - 30,
                });
              },
            }
          );

          // Both wheels rotate continuously.
          gsap.to([rear, front], {
            rotation: 360,
            duration: 1.1,
            ease: "none",
            repeat: -1,
          });

          // Tail gently sways around its base.
          gsap.to(tail, {
            rotation: 10,
            duration: 0.75,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        }
      );

      return () => mm.revert();
    }, rider);

    return () => ctx.revert();
  }, []);

  return (
    <div className="cat-bike-track">
      <div className="cat-bike-rider" ref={riderRef}>
        {/* Wheels behind the bicycle frame */}
        <img
          ref={rearWheelRef}
          className="cat-bike-layer cat-bike-rear-wheel"
          src={`${ASSET}-rear-wheel.png`}
          alt=""
          draggable="false"
        />

        <img
          ref={frontWheelRef}
          className="cat-bike-layer cat-bike-front-wheel"
          src={`${ASSET}-front-wheel.png`}
          alt=""
          draggable="false"
        />

        {/* Tail behind the cat's body */}
        <img
          ref={tailRef}
          className="cat-bike-layer cat-bike-tail"
          src={`${ASSET}-tail.png`}
          alt=""
          draggable="false"
        />

        {/* Main cat and bicycle frame */}
        <img
          className="cat-bike-layer cat-bike-body"
          src={`${ASSET}-body.png`}
          alt="An orange tabby cat riding a vintage bicycle"
          draggable="false"
        />
      </div>
    </div>
  );
}
