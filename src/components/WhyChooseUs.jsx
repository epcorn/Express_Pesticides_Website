"use client";

import { motion } from "framer-motion";
import { features } from "@/data/whychooseusData";
import ServiceCard from "./ServiceCard";
import Link from "next/link";
import { createSlug } from "@/app/why_choose_us/[slug]/page";
import { cardVariant, contVariant, hVariant } from "@/data/helper";

const MotionLink = motion.create(Link);

export default function WhyChooseUs() {
  return (
    <section className="py-10 sm:py-12 md:py-20 bg-gray-50 min-h-0">
      {/* Heading */}
      <div className="max-w-4xl mx-auto text-center mb-8 md:mb-12 px-4 sm:px-6">
        <motion.h2
          {...hVariant}
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-black mb-3 sm:mb-4"
        >
          Why Choose Express Pesticides
        </motion.h2>
        <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
          At Express Pesticides, we blend science, technology, and technique to deliver smarter pest and hygiene solutions.
        </p>
      </div>

      {/* Feature Cards Grid */}
      <motion.div
        {...contVariant}
        className="max-w-6xl mx-auto grid gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 px-4 sm:px-6"
      >
        {features.map((feature, index) => {
          const key = createSlug(feature.name);
          return (
            <MotionLink
              key={feature.name}
              href={`/why_choose_us/${key}`} variants={cardVariant}
              className="flex flex-col items-center text-center bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <ServiceCard name={feature.name} cover={true} logo={feature.logo} />
              <p className="text-gray-600 text-sm sm:text-base mt-3">
                {feature.description}
              </p>
            </MotionLink>
          );
        })}
      </motion.div>

      {/* Footer Tagline */}
      <div className="mt-10 sm:mt-12 text-center px-4 sm:px-6">
        <p className="text-blue-600 font-semibold text-lg sm:text-xl">
          Express Pesticides — Smart. Safe. Sustainable.
        </p>
      </div>
    </section>
  );
}