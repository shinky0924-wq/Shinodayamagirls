/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import siteContent from '../data/siteContent.json';
import { BASE_SITE_URL } from './seo';

function computeValidThrough(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return '2027-05-31';
  }
  parsed.setUTCMonth(parsed.getUTCMonth() + 6);
  return parsed.toISOString().slice(0, 10);
}

export function getRootStructuredData(isoDate: string = '2026-11-30') {
  const validThrough = computeValidThrough(isoDate);
  const faqItems = Array.isArray(siteContent?.faq?.items) ? siteContent.faq.items : [];
  const flowItems = Array.isArray(siteContent?.flow?.items) ? siteContent.flow.items : [];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_SITE_URL}/#website`,
        url: `${BASE_SITE_URL}/`,
        name: '信太山ガールズ（信太山新地求人公式サイト）',
        alternateName: [
          '信太山新地',
          '信太山新地求人',
          '信太山求人',
          '信太山新地 求人',
          '信太山新地 バイト',
          '信太山新地 未経験',
          '信太山新地 日払い',
          '信太山新地バイト',
          '信太山新地女性求人',
          '信太山ガールズ',
        ],
        description:
          '信太山新地の女性向け公式求人情報サイト。お店が直接募集し、仕事内容・お給料（15分3,800円〜・即日全額現金日払い）・待遇・働き方・サポート体制まで応募前に分かりやすくご案内しています。',
        inLanguage: 'ja-JP',
        about: {
          '@type': 'Thing',
          name: '信太山新地',
          description: '大阪府和泉市に位置する伝統ある旅館街・信太山新地',
        },
        publisher: {
          '@id': `${BASE_SITE_URL}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${BASE_SITE_URL}/blog?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${BASE_SITE_URL}/#organization`,
        name: '信太山ガールズ（旅館直営求人・女性採用サポート）',
        url: `${BASE_SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_SITE_URL}/favicon.png`,
        },
        knowsAbout: [
          '信太山新地 求人',
          '信太山求人',
          '信太山新地 バイト',
          '信太山新地 給料・日払い',
          '信太山新地 未経験',
          '信太山新地 仕事内容',
          '信太山新地 週1・短期バイト・副業',
          '信太山新地 年齢条件（20歳以上・20代〜40代）',
          '信太山新地 お店選び・半年ルール',
          '信太山新地 体験入店・履歴書不要面接',
          '店先顔見せなし・待機所（スタンドまたは旅館）',
          '15分単位のコース別報酬制度',
          '毎月20日エリア一斉定休日',
          '信太山新地 寮・出稼ぎ・送迎',
        ],
        publishingPrinciples: `${BASE_SITE_URL}/policy`,
        correctionsPolicy: `${BASE_SITE_URL}/policy`,
        knowsLanguage: 'ja',
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          url: 'https://lin.ee/Z70RRKH',
          availableLanguage: ['Japanese'],
        },
        sameAs: ['https://lin.ee/Z70RRKH'],
      },
      {
        '@type': 'WebPage',
        '@id': `${BASE_SITE_URL}/#webpage`,
        url: `${BASE_SITE_URL}/`,
        name: '信太山新地 求人・バイト・未経験｜信太山ガールズ【お店直接募集】15分3,800円〜日払い',
        description:
          '大阪府和泉市・信太山新地の老舗旅館直営「信太山ガールズ」公式直接募集サイトです。未経験のバイトも安心の店先顔出しなし・待機所待機で15分3,800円〜即日全額現金日払い（天引き0円）。仕事内容・給料・週1勤務・個室寮・身バレ対策まで丁寧にご案内します。',
        inLanguage: 'ja-JP',
        datePublished: '2026-10-01T00:00:00+09:00',
        dateModified: `${isoDate}T00:00:00+09:00`,
        author: {
          '@id': `${BASE_SITE_URL}/#organization`,
        },
        publisher: {
          '@id': `${BASE_SITE_URL}/#organization`,
        },
        reviewedBy: {
          '@type': 'Organization',
          name: '信太山ガールズ 採用・安全管理担当（女性専任アドバイザー・採用マネージャー）',
          url: `${BASE_SITE_URL}/about`,
        },
        significantLink: [
          `${BASE_SITE_URL}/about`,
          `${BASE_SITE_URL}/policy`,
          `${BASE_SITE_URL}/compare`,
          `${BASE_SITE_URL}/quick-guide`,
          `${BASE_SITE_URL}/types/weekly-1`,
          `${BASE_SITE_URL}/types/short-term`,
        ],
        isPartOf: {
          '@id': `${BASE_SITE_URL}/#website`,
        },
        about: {
          '@id': `${BASE_SITE_URL}/#localbusiness`,
        },
        mainEntity: {
          '@id': `${BASE_SITE_URL}/#jobposting`,
        },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', 'h2', '#hero-tagline', '#hero-description', '.ai-direct-answer'],
        },
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${BASE_SITE_URL}/#localbusiness`,
        name: '信太山ガールズ（信太山新地 老舗旅館直営グループ）',
        url: `${BASE_SITE_URL}/`,
        image: `${BASE_SITE_URL}/images/hero_woman_search_pc.jpg`,
        priceRange: '15分3,800円〜（日払い・天引き0円）',
        description:
          '大阪府和泉市・JR阪和線「信太山駅」徒歩5分の信太山新地旅館街における老舗旅館直営の女性向け公式求人・採用窓口。店先顔見せなし・待機所（スタンドまたは旅館）待機。',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '幸二丁目（信太山新地 旅館街）',
          addressLocality: '和泉市',
          addressRegion: '大阪府',
          postalCode: '594-0003',
          addressCountry: 'JP',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 34.4984,
          longitude: 135.4371,
        },
        areaServed: [
          { '@type': 'City', name: '和泉市' },
          { '@type': 'City', name: '堺市' },
          { '@type': 'City', name: '大阪市' },
          { '@type': 'AdministrativeArea', name: '大阪府' },
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            opens: '10:00',
            closes: '24:00',
          },
        ],
        sameAs: ['https://lin.ee/Z70RRKH'],
      },
      {
        '@type': 'JobPosting',
        '@id': `${BASE_SITE_URL}/#jobposting`,
        identifier: {
          '@type': 'PropertyValue',
          name: '信太山ガールズ',
          value: 'SHINODAYAMA-DIRECT-01',
        },
        title: '信太山新地 コンパニオン・接客スタッフ（未経験歓迎・顔出しなし・日払いバイト可）',
        description:
          '大阪府和泉市・信太山新地（JR阪和線「信太山駅」徒歩約5分）の老舗旅館直営店による女性直接募集求人です。店先での顔出しなし・待機所（スタンドまたは旅館）待機で、15分3,800円〜／30分7,600円〜／60分15,200円〜を退勤時に即日全額現金日払い（紹介料・雑費天引き0円）。完全自由出勤制（10:00〜24:00・週1日〜・短時間相談可／毎月20日一斉定休日）、未経験歓迎、履歴書不要、JR信太山駅周辺個室寮・送迎・交通費規定支給相談可。',
        datePosted: '2026-10-01',
        validThrough,
        employmentType: ['PART_TIME', 'TEMPORARY', 'OTHER'],
        hiringOrganization: {
          '@id': `${BASE_SITE_URL}/#organization`,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '幸二丁目（信太山新地 旅館街）',
            addressLocality: '和泉市',
            addressRegion: '大阪府',
            postalCode: '594-0003',
            addressCountry: 'JP',
          },
        },
        applicantLocationRequirements: {
          '@type': 'Country',
          name: 'JP',
        },
        baseSalary: {
          '@type': 'MonetaryAmount',
          currency: 'JPY',
          value: {
            '@type': 'QuantitativeValue',
            minValue: 15200,
            unitText: 'HOUR',
          },
        },
        workHours: '10:00〜24:00（完全自由出勤制・週1日〜・1日3〜4時間の短時間相談可／毎月20日一斉定休日）',
        qualifications:
          '満20歳以上の女性（未経験・経験者歓迎、20代〜40代相談可 ※20歳未満および高校生不可・公的顔写真付き身分証明書1点必須）',
        experienceRequirements: '未経験者歓迎（経験不問・ブランク可・事前説明と仲居スタッフによるサポートあり）',
        responsibilities:
          '店先顔出しなしの待機所（スタンドまたは旅館）での待機、仲居スタッフ案内による15分〜60分の短時間個室接客（お茶出し・飲酒・客室清掃・営業連絡なし、避妊具着用100%厳守）',
        jobBenefits:
          '店先顔出しなし・待機所待機、即日全額現金日払い、天引き0円、衣装無料貸出、JR信太山駅周辺個室寮相談可、往復交通費規定支給・送迎・専用駐車場、提携託児サポート相談可',
        directApply: true,
        industry: '旅館・接客業',
      },
      {
        '@type': 'DefinedTermSet',
        '@id': `${BASE_SITE_URL}/#glossary`,
        name: '信太山新地・求人公式用語集',
        inLanguage: 'ja-JP',
        hasDefinedTerm: [
          {
            '@type': 'DefinedTerm',
            name: '信太山新地',
            description:
              '大阪府和泉市幸二丁目にある伝統的な旅館街。店先での顔出しがなく、待機所待機と仲居案内を特徴とする。',
          },
          {
            '@type': 'DefinedTerm',
            name: '待機所（スタンドまたは旅館）',
            description:
              'キャストがご案内の合間に待つ専用スペース。通りの玄関先に座って顔を見せるスタイルではない。',
          },
          {
            '@type': 'DefinedTerm',
            name: '15分単位のショートコース制',
            description:
              '最短15分（3,800円〜）を基準に、30分7,600円〜・45分11,400円〜・60分15,200円〜と15分刻みで報酬が加算される仕組み。',
          },
          {
            '@type': 'DefinedTerm',
            name: '毎月20日一斉定休日',
            description:
              '曜日に関わらず毎月20日は信太山新地エリア全体が休業となる慣習。',
          },
          {
            '@type': 'DefinedTerm',
            name: 'お店直接募集',
            description:
              '外部スカウトや仲介業者を通さず店舗へ直接相談・応募できるため、紹介料や中抜き天引きがない応募方式。',
          },
          {
            '@type': 'DefinedTerm',
            name: '半年ルール',
            description:
              '信太山新地エリア内の店舗間移籍に関する慣習（一定期間の移籍制限）。',
          },
        ],
      },
      {
        '@type': 'HowTo',
        '@id': `${BASE_SITE_URL}/#howto`,
        name: '信太山新地 求人応募からお仕事開始までの流れ（5ステップ）',
        description:
          '応募を決める前のLINE相談から事前説明・見学・条件確認・勤務開始までの5ステップをご案内します。',
        inLanguage: 'ja-JP',
        step: flowItems.map((item, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: `${item.number}｜${item.title}`,
          text:
            idx === 0
              ? '24時間受付の公式LINEから匿名・質問のみで相談できます。'
              : idx === 1
                ? '希望の出勤日数・時間帯・不安な点を女性サポート担当が確認し説明します。'
                : idx === 2
                  ? '履歴書不要・私服のまま実際の待機場所や館内を見学・面談できます（顔写真付き身分証1点持参）。'
                  : idx === 3
                    ? '報酬・保証条件・ルールを書面と口頭で確認し、納得した上で応募・勤務を決められます。'
                    : '希望日にあわせて勤務または希望者のみの体験入店をスタートし、退勤時に全額現金日払いを受け取ります。',
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${BASE_SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '信太山新地 求人',
            item: `${BASE_SITE_URL}/`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${BASE_SITE_URL}/#faq`,
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}
