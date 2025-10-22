import { Link } from "react-router-dom";
import { useState } from "react";
import Features from "../components/Features.jsx";

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="font-inter overflow-x-hidden w-full">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-20 bg-black/70 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Starwave
          </h1>
          <button
            className="md:hidden text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            ☰
          </button>
          <ul className="hidden md:flex gap-8 text-sm font-semibold text-white">
            {["Home", "Features", "About", "Contact"].map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase()}`}
                  className="hover:text-purple-400 transition"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {menuOpen && (
          <ul className="md:hidden bg-black border-t border-white/10 px-6 py-4 space-y-4 text-white">
            {["Home", "Features", "About", "Contact"].map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase()}`}
                  className="block hover:text-purple-400 transition"
                  onClick={() => setMenuOpen(false)}
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>

      {/* Hero */}
      <section
        id="home"
        className="relative h-screen flex items-center justify-center text-center"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm"></div>

        <div className="relative z-10 px-6">
          <h2 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-lg">
            Musik Tanpa Batas 🎵
          </h2>
          <p className="text-lg md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Rasakan atmosfer kosmik dengan setiap alunan musikmu. 
            Dari bumi hingga bintang, musik selalu menemanimu.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to='/register'>
            <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-full font-semibold transition text-white">
              Mulai Gratis
            </button>
            </Link>
            <button className="px-6 py-3 border border-gray-500 hover:border-purple-400 rounded-full font-semibold transition text-white">
              Pelajari Lebih Lanjut
            </button>
          </div>
        </div>
      </section>

      {/* Features */}
      <Features />

      {/* About */}
      <section id="about" className="py-24 px-6 text-center bg-black">
        <h3 className="text-4xl font-bold mb-6 text-purple-400">Tentang Kami</h3>
        <p className="max-w-2xl mx-auto text-gray-400 leading-relaxed">
          Starwave lahir dari inspirasi alam semesta. 
          Kami percaya musik adalah gelombang kosmik yang menghubungkan semua orang, 
          dari satu hati ke hati lainnya, dengan adanya starwave kami ingin menciptakan
          musisi muda berbakat di seluruh dunia untuk dapat menyalurkan karya mereka kepada
          masyarakat di manapun mereka berada.
        </p>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 px-6 bg-gray-900 text-center">
        <h3 className="text-4xl font-bold mb-6 text-blue-400">Hubungi Kami</h3>
        <p className="text-gray-400 mb-4">📧 justinirawan15@gmail.com</p>
        <p className="text-gray-400 mb-4">☎️ +62 878-1308-3139</p>
        <p className="text-gray-400">📍 Jakarta, Indonesia</p>
      </section>

      {/* Footer */}
      <footer className="py-6 bg-black border-t border-white/10 text-center text-gray-500">
        © 2025 Starwave. All rights reserved.
      </footer>
    </div>
  );
}
