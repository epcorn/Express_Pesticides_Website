"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ChevronRight, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { leftToRight, springReveal } from "@/data/helper";

const LINKS = [
  ["HOME", "/"],
  ["SERVICES", "/services"],
  ["PRODUCTS", "/products"],
  ["BLOGS", "/blogs"],
  ["PEST LIBRARY", "/pestlibrary"],
  ["ABOUT US", "/aboutus"],
  ["CONTACT US", "/contactus"],
  ["Join Us", "/joinus"],
];

const DOWNLOAD_GROUPS = [
  {
    name: "Services",
    desc: "Brochures & SOPs",
    links: [
      ["BirdRid Service Brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826441/express_pesticides/services/BirdRid_Service_Brochure_lmbydd.pdf"],
      ["Garbage Landfill Brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826439/express_pesticides/services/Garbage_Landfill_Brochure_dluavp.pdf"],
      ["Pre-construction brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826442/express_pesticides/services/Pre-construction_brochure_e1vmpk.pdf"],
      ["Reticulation System Brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826438/express_pesticides/services/Reticulation_System_Brochure_xjyjkh.pdf"],
    ],
  },
  {
    name: "Products",
    desc: "Datasheets",
    links: [
      ["Birdrid brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826174/express_pesticides/products_pdf/Birdrid_brochure_xexd0f.pdf"],
      ["Crack Selling brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785827158/express_pesticides/products_pdf/Crack_Selling_brochure_compressed_cevh4w.pdf"],
      ["Reptout Repellent brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826173/express_pesticides/products_pdf/Reptout_Repellent_brochure_pw8lfk.pdf"],
      ["Rodein Bait station brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826172/express_pesticides/products_pdf/Rodein_Bait_station_brochure_hbbyaa.pdf"],
      ["Rodent Repellent brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785827160/express_pesticides/products_pdf/Rodent_Repellent_brochure_compressed_ismunb.pdf"],
      ["SNAPPER Electric Catcher brochure", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785826168/express_pesticides/products_pdf/SNAPPER_Electric_Catcher_brochure_uchipx.pdf"],
    ],
  },
  {
    name: "Company Data",
    desc: "Certificates",
    links: [
      ["GST Certificate", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825952/express_pesticides/GST_Certificate_qfv6pc.pdf"],
      ["IGBC Certificate 2026", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825960/express_pesticides/IGBC_Certificate_2026_qleut7.pdf"],
      ["ISO 14001 2015 Certificate", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825960/express_pesticides/ISO_14001_2015_Certificate_rqprva.pdf"],
      ["ISO 45001 2018 Certificate", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825961/express_pesticides/ISO_45001_2018_Certificate_fpoeaf.pdf"],
      ["ISO 9001 2015 Certificate", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825961/express_pesticides/ISO_9001_2015_Certificate_ji0p92.pdf"],
      ["MSME Certificate", "https://res.cloudinary.com/djc8opvcg/image/upload/v1785825958/express_pesticides/MSME_Certificate_j5lmcb.pdf"],
    ],
  },
];

export default function Navbar() {
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDownloadOpen, setMobileDownloadOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(DOWNLOAD_GROUPS[0].name);
  const leaveTimer = useRef(null);
  const navRef = useRef(null);

  const showMenu = () => {
    clearTimeout(leaveTimer.current);
    setOpen(true);
  };
  const hideMenu = () => {
    leaveTimer.current = setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    const onDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => {
      clearTimeout(leaveTimer.current);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const currentGroup =
    DOWNLOAD_GROUPS.find((g) => g.name === activeCat) || DOWNLOAD_GROUPS[0];

  return (
    <nav
      ref={navRef}
      className="fixed inset-x-0 top-0 z-50 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200"
    >
      <div className="h-full max-w-[1440px] mx-auto pl-3 sm:pl-5 flex items-center justify-between gap-2">
        {/* Left: Mobile button + Desktop links */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-300 text-slate-900"
            aria-label="Toggle menu"
          >
            <motion.div
              animate={{ rotate: mobileOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.div>
          </button>

          <div className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs xl:text-sm font-semibold uppercase whitespace-nowrap">
            {LINKS.slice(0, 7).map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={`py-1.5 border-b-2 transition-colors ${path === href
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-800 hover:text-blue-700"
                  }`}
              >
                {label}
              </Link>
            ))}

            {/* Hover Download Flyout */}
            <div
              className="relative"
              onMouseEnter={showMenu}
              onMouseLeave={hideMenu}
            >
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg uppercase transition ${open ? "bg-blue-50 text-blue-700" : "text-slate-800 hover:bg-slate-100"
                  }`}
              >
                Download
                <ChevronDown className={`w-4 h-4 transition ${open ? "rotate-180" : ""}`} />
              </button>

              <div
                className={`absolute left-0 top-[calc(100%+8px)] w-[min(92vw,520px)] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden transition duration-150 origin-top-left ${open
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 -translate-y-1.5 pointer-events-none"
                  }`}
              >
                <div className="h-1 bg-gradient-to-r from-blue-600 to-sky-500" />
                <div className="grid grid-cols-12">
                  <div className="col-span-5 bg-slate-50 border-r border-slate-200 p-2 space-y-1">
                    {DOWNLOAD_GROUPS.map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        onMouseEnter={() => setActiveCat(g.name)}
                        onClick={() => setActiveCat(g.name)}
                        className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between transition ${currentGroup.name === g.name
                          ? "bg-white text-blue-700 shadow-sm ring-1 ring-blue-200"
                          : "text-slate-700 hover:bg-white/70"
                          }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{g.name}</div>
                          <div className="text-[11px] text-slate-500 normal-case">
                            {g.desc}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 shrink-0" />
                      </button>
                    ))}
                  </div>

                  <div className="col-span-7 p-3">
                    <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-900">
                        {currentGroup.name}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold normal-case">
                        {currentGroup.links.length} PDFs
                      </span>
                    </div>
                    <ul className="space-y-0.5 max-h-60 overflow-y-auto">
                      {currentGroup.links.map(([name, url]) => (
                        <li key={name}>
                          <a
                            href={url}
                            download={`${name}.pdf`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 normal-case"
                          >
                            <span className="truncate">{name}</span>
                            <Download className="w-4 h-4 shrink-0 text-slate-400" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/joinus"
              className={`py-1.5 border-b-2 transition-colors ${path === "/joinus"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-800 hover:text-blue-700"
                }`}
            >
              Join Us
            </Link>
          </div>
        </div>


   {/* Right: Tagline + Logo */}
<div className="flex items-center shrink-0 h-full relative z-30">
  <motion.div
    variants={springReveal}
    initial="hidden"
    animate="visible"
    className="relative h-24 w-36 sm:h-28 sm:w-40 md:h-30 md:w-50 -mb-5 sm:-mb-7 pointer-events-none select-none"
  >
    <Image
      src="https://res.cloudinary.com/epcorn/image/upload/v1762003511/Express_Pesticides_Website/HOMEPAGE_IMAGES/Be_sure_we_are_there_background_removed_qce4xf.png"
      alt="Be Sure Tagline"
      fill
      priority
      className="object-contain object-right"
    />
  </motion.div>

  <motion.div
    variants={leftToRight}
    initial="hidden"
    animate="visible"
    className="shrink-0"
  >
    <Link
      href="/"
      className="block relative h-12 w-28 sm:w-40 md:w-44"
    >
      <Image
        src="https://res.cloudinary.com/epcorn/image/upload/v1762003702/Express_Pesticides_Website/HOMEPAGE_IMAGES/Express_pestcide_logo_transparent_ra6ld9.png"
        alt="Express Pesticides Logo"
        fill
        priority
        className="object-contain object-right"
      />
    </Link>
  </motion.div>
</div>


      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden bg-white border-b border-slate-200 shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto overflow-x-hidden"
          >
            {LINKS.map(([label, href], index) => (
              <motion.div
                key={href}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
              >
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-5 py-3.5 text-sm font-semibold uppercase border-b border-slate-100 transition-colors ${path === href
                    ? "text-blue-700 bg-blue-50/50"
                    : "text-slate-900 hover:bg-slate-50"
                    }`}
                >
                  {label}
                </Link>
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: LINKS.length * 0.03 }}
              className="px-5 py-3.5"
            >
              <button
                type="button"
                onClick={() => setMobileDownloadOpen((v) => !v)}
                className="w-full flex items-center justify-between text-sm font-semibold uppercase text-slate-900"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-blue-600" />
                  Download
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${mobileDownloadOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              <AnimatePresence>
                {mobileDownloadOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 space-y-2 bg-slate-100 p-3 rounded-xl border border-slate-200">
                      {DOWNLOAD_GROUPS.map((g) => (
                        <details
                          key={g.name}
                          className="group border-b border-slate-200/70 last:border-none pb-1 last:pb-0"
                        >
                          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer w-full flex items-center justify-between py-1.5 text-[12px] font-bold uppercase text-slate-600 hover:text-slate-900">
                            <span>{g.name}</span>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
                          </summary>

                          <div className="p-2 pt-1 space-y-1 bg-white rounded-lg mt-1">
                            {g.links.map(([name, url]) => (
                              <a
                                key={name}
                                href={url}
                                download={`${name}.pdf`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center justify-between py-1.5 px-1 text-sm text-slate-700 hover:text-blue-700"
                              >
                                <span>{name}</span>
                                <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}