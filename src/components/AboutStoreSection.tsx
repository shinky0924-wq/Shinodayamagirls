/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LucideIcon from './LucideIcon';

interface AboutStoreSectionProps {
  onCtaclick: () => void;
}

export default function AboutStoreSection({ onCtaclick }: AboutStoreSectionProps) {
  return (
    <section
      id="about-store"
      className="py-16 sm:py-20 bg-[#F7F2EC]/70 border-y border-[#ECE3D8]"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Store Interior Photo */}
          <div className="lg:col-span-5">
            <figure className="bg-white p-2 sm:p-2.5 rounded-3xl border border-[#E9DFD4] shadow-[0_6px_24px_rgba(166,93,121,0.06)] overflow-hidden">
              <div className="relative rounded-2xl overflow-hidden bg-[#F7F2EC]">
                <img
                  src="/images/about_ryokan_corridor_new.webp"
                  alt="信太山ガールズ 落ち着いた和の空間イメージ"
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto aspect-[4/3] object-cover"
                />
                <span className="absolute bottom-2.5 right-2.5 bg-black/60 text-white text-[11px] font-medium px-2.5 py-1 rounded-md">
                  ※画像は雰囲気イメージです
                </span>
              </div>
              <figcaption className="px-3 pt-2.5 pb-1 text-xs text-[#666666]">
                落ち着いた和の空間で、事前の見学やご相談も可能です。
              </figcaption>
            </figure>
          </div>

          {/* Right Column: Clear Explanatory Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#A65D79] uppercase mb-2">
                ABOUT OUR SHOP
              </p>
              <h2 className="font-display font-bold text-[22px] sm:text-3xl text-[#333333] leading-snug text-balance mb-2">
                信太山ガールズとは？
              </h2>
              <p className="font-display font-bold text-base sm:text-lg text-[#85465F] leading-snug text-balance">
                あなたの希望を大切に、一人ひとりと丁寧に向き合います。
              </p>
            </div>

            <div className="space-y-3.5 text-sm sm:text-base text-[#333333] leading-relaxed text-pretty">
              <p>
                信太山ガールズは、大阪・信太山新地で働きたい女性のための、料亭直営の公式求人窓口です。
              </p>
              <p>
                私たちが大切にしているのは、ただ働く場所をご案内することではありません。
              </p>
              <p>
                女性一人ひとりの希望や不安にしっかり耳を傾け、仕事内容やお給料、勤務時間、待遇などを分かりやすくお伝えし、納得したうえでお仕事を始めていただくことです。
              </p>

              <div className="bg-white rounded-2xl border border-[#E9DFD4] px-4 py-3.5 space-y-1.5 text-sm text-[#4A4A4A]">
                <p>「初めてなので、何も分からなくて不安」</p>
                <p>「今より自分に合った環境で働きたい」</p>
                <p>「お給料や待遇について詳しく知りたい」</p>
                <p>「自分の希望する働き方ができるか相談したい」</p>
              </div>

              <p>
                そんな一人ひとりの気持ちを大切にし、疑問や不安を一つずつ解消できるよう丁寧に対応します。
              </p>
              <p>
                当店はお店による直接募集だからこそ、仕事内容や勤務条件について、採用を担当するお店に直接確認していただけます。
              </p>
              <p>
                応募を急かすのではなく、まずは知りたいことを確認し、自分に合った環境かどうかをじっくり考えていただきたいと考えています。
              </p>
              <p>
                未経験の方も、経験を活かして働きたい方も、まずは気軽にご相談ください。
              </p>
              <p className="font-medium text-[#85465F]">
                「ここで働いてみたい」と納得して選んでいただけること。
                <br />
                それが、信太山ガールズの大切にしている姿勢です。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-white rounded-xl border border-[#E9DFD4] px-4 py-3">
                <p className="text-[11px] font-bold text-[#A65D79] mb-0.5">募集形式</p>
                <p className="font-bold text-xs sm:text-sm text-[#333333]">お店直接募集（仲介なし）</p>
              </div>
              <div className="bg-white rounded-xl border border-[#E9DFD4] px-4 py-3">
                <p className="text-[11px] font-bold text-[#A65D79] mb-0.5">待機方法</p>
                <p className="font-bold text-xs sm:text-sm text-[#333333]">店先での顔出しなし</p>
              </div>
              <div className="bg-white rounded-xl border border-[#E9DFD4] px-4 py-3">
                <p className="text-[11px] font-bold text-[#A65D79] mb-0.5">事前説明</p>
                <p className="font-bold text-xs sm:text-sm text-[#333333]">見学・質問のみ歓迎</p>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onCtaclick}
                id="about-store-line-cta"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-bold text-sm border border-[#E2CED6] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LucideIcon name="MessageCircle" size={16} className="text-[#06C755]" />
                <span>お店の特徴や雰囲気をLINEで聞く</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
