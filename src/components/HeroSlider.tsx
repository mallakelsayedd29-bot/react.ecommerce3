'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const slides = [
  {
    title: 'Fresh products delivered to your door',
    text: 'Get 20% off your first order. Fast delivery and easy returns.',
    button: 'Shop now',
    link: '/products',
    bg: 'from-green-700 via-green-600 to-emerald-400',
  },
  {
    title: 'Best deals of the week',
    text: 'Top rated products at prices you will love.',
    button: 'See the deals',
    link: '/products?sort=-ratingsAverage',
    bg: 'from-emerald-800 via-teal-600 to-green-400',
  },
  {
    title: 'Shop by your favourite brands',
    text: 'Browse hundreds of trusted brands in one place.',
    button: 'Explore brands',
    link: '/brands',
    bg: 'from-lime-700 via-green-600 to-teal-400',
  },
]

export default function HeroSlider({ images = [] }: { images?: string[] }) {
  const [current, setCurrent] = useState(0)

  // change the slide every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((index) => (index + 1) % slides.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative overflow-hidden rounded-2xl">
      {slides.map((slide, index) => (
        <div
          key={slide.title}
          className={`bg-gradient-to-r ${slide.bg} text-white transition-opacity duration-700 ${
            index === current ? 'opacity-100 relative' : 'opacity-0 absolute inset-0 pointer-events-none'
          }`}
        >
          <div className="grid md:grid-cols-2 items-center gap-6 px-6 sm:px-12 py-10 md:py-14 min-h-[320px]">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold leading-tight">{slide.title}</h2>
              <p className="mt-3 text-white/90">{slide.text}</p>
              <Link
                href={slide.link}
                className="inline-block mt-6 bg-white text-main font-semibold px-6 py-2.5 rounded-lg hover:bg-gray-100"
              >
                {slide.button}
              </Link>
            </div>

            <div className="hidden md:flex justify-end gap-3">
              {images.slice(index * 3, index * 3 + 3).map((src, imageIndex) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className={`w-32 h-40 lg:w-40 lg:h-52 object-cover rounded-xl shadow-lg border-4 border-white/70 ${
                    imageIndex === 1 ? 'mt-6' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      ))}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            onClick={() => setCurrent(index)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              index === current ? 'w-6 bg-white' : 'w-2 bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
