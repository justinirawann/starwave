// src/components/Features.jsx
import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";

const features = [
  { icon: "🎧", title: "Kualitas Tinggi", desc: "Streaming dengan suara jernih hingga kualitas lossless." },
  { icon: "🚀", title: "Tanpa Batas", desc: "Akses jutaan lagu tanpa iklan yang mengganggu." },
  { icon: "📱", title: "Multi-Device", desc: "Nikmati musikmu di semua perangkat dengan sinkronisasi." },
  { icon: "🌌", title: "Mood Kosmik", desc: "Nikmati playlist sesuai suasana hati dengan tema alam semesta." },
  { icon: "🤖", title: "AI Playlist", desc: "Dapatkan rekomendasi lagu personal dari AI kami." },
  { icon: "🔒", title: "Privasi Terjaga", desc: "Data kamu aman dengan enkripsi terkini." },
  { icon: "⚡", title: "Cepat & Ringan", desc: "UI responsif, performa halus di semua device." },
  { icon: "🎤", title: "Lirik Interaktif", desc: "Ikuti lagu favoritmu dengan tampilan lirik real-time." },
  { icon: "🌍", title: "Global Hits", desc: "Temukan tren musik terbaru dari seluruh dunia." }

];

export default function Features() {
  return (
    <section id="features" className="relative py-20 bg-gradient-to-b from-indigo-950 to-black text-white">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold">✨ Features</h2>
        <p className="text-gray-400 mt-2">Nikmati fitur unggulan kami</p>
      </div>

      <div className="relative feature-swiper px-8 overflow-hidden">

        {/* Blur kiri & kanan */}
        <div className="absolute top-0 left-0 h-full w-24 bg-gradient-to-r from-indigo-950 to-transparent z-10 pointer-events-none"></div>
        <div className="absolute top-0 right-0 h-full w-24 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none"></div>

        <Swiper
          modules={[EffectCoverflow, Navigation]}
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          slidesPerView={"auto"}
          loop={true}
          navigation={{ nextEl: ".feature-next", prevEl: ".feature-prev" }}
          coverflowEffect={{
            rotate: 0,
            stretch: 0,
            depth: 120,
            modifier: 3,
            slideShadows: false,
          }}
          className="max-w-5xl mx-auto"
        >
          {features.map((f, idx) => (
            <SwiperSlide key={idx} className="max-w-[260px]">
              <div className="feature-card bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-center">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="text-gray-300 text-sm mt-2">{f.desc}</p>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Tombol navigasi */}
        <div className="absolute inset-0 flex items-center justify-between px-4">
        <button
            className="feature-prev w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md flex items-center justify-center transition z-20"
            aria-label="Previous"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
        </button>
        <button
            className="feature-next w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-md flex items-center justify-center transition z-20"
            aria-label="Next"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
        </button>
        </div>

      </div>

      {/* Styling untuk aktif vs blur */}
      <style>{`
        .feature-swiper .swiper-slide .feature-card {
          transform: scale(0.88);
          filter: blur(2px);
          opacity: 0.6;
          transition: all 400ms ease;
        }
        .feature-swiper .swiper-slide-active .feature-card {
          transform: scale(1);
          filter: blur(0);
          opacity: 1;
          background: rgba(31, 41, 55, 0.75);
          border-color: rgba(168, 85, 247, 0.5);
          box-shadow: 0 20px 40px rgba(168, 85, 247, 0.2);
        }
        .feature-swiper .swiper-slide-next .feature-card,
        .feature-swiper .swiper-slide-prev .feature-card {
          transform: scale(0.95);
          filter: blur(1px);
          opacity: 0.85;
        }
      `}</style>
    </section>
  );
}
