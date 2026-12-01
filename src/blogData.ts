/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import rawArticleIndex from '../data/blogArticlesIndex.json';

export interface BlogArticleSection {
  heading: string;
  body?: string;
  points?: string[];
  subsections?: {
    subheading: string;
    text: string;
  }[];
}

export interface BlogArticleFAQ {
  question: string;
  answer: string;
}

export interface BlogArticleContentBlock {
  type: 'p' | 'h2' | 'h3' | 'list' | 'qna' | 'cta';
  text?: string;
  items?: string[];
  question?: string;
  answer?: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  categoryLabel?: string;
  publishedAt?: string;
  updatedAt?: string;
  readTime?: string;
  summary: string;
  eyeCatch: string;
  author?: {
    name: string;
    role: string;
    avatar?: string;
  };
  tags?: string[];
  keyPoints?: string[];
  noindex?: boolean;
  canonicalSlug?: string;
  content?: 
    | BlogArticleContentBlock[]
    | {
        intro?: string;
        sections?: BlogArticleSection[];
        faqs?: BlogArticleFAQ[];
        conclusion?: string;
      };
}

export function sortBlogArticlesNewestFirst<T extends { id?: string; publishedAt?: string }>(articles: T[]): T[] {
  return articles
    .map((article, idx) => ({ article, idx }))
    .sort((a, b) => {
      const dateA = String(a.article.publishedAt || '');
      const dateB = String(b.article.publishedAt || '');
      if (dateB !== dateA) {
        return dateB.localeCompare(dateA);
      }
      const numA = /^\d+$/.test(String(a.article.id || '')) ? Number(a.article.id) : -1;
      const numB = /^\d+$/.test(String(b.article.id || '')) ? Number(b.article.id) : -1;
      if (numB !== numA) {
        return numB - numA;
      }
      return b.idx - a.idx;
    })
    .map((entry) => entry.article);
}

export const BLOG_ARTICLES: BlogArticle[] = sortBlogArticlesNewestFirst(rawArticleIndex as BlogArticle[]);

// Strict 1-to-1 unique mapping for photographic assets so NO image is reused ("画像は２度使わないようにして / 画像が被ってる記事あるよ")
// ALL photos feature Japanese people or authentic Japanese ryotei/cafe/interior scenes - NO foreigners ("外国人の画像は使わないで日本人にして")
export const ARTICLE_EXCLUSIVE_IMAGES: Record<string, string> = {
  'cast-direct-interview': '/images/shinodayama_cast_mai_1792225964470.webp',
  'recruiter-direct-interview': '/images/shinodayama_advisor_sakura_1792225964799.webp',
  'shinodayamashinchi-beginner-guide': '/images/shinodayama_hero_banner_1792225964954.webp',
  'shinodayamashinchi-salary-system': '/images/col_salary_yen_1792463652387.webp',
  'shinodayamashinchi-privacy-guide': '/images/col_privacy_safe_1792463653857.webp',
  'shinodayamashinchi-housing-support': '/images/col_dorm_interior_1792463651469.webp',
  'shinodayamashinchi-interview-guide': '/images/col_interview_counseling_jp_1792475575633.webp',
  'shinodayamashinchi-trial-guide': '/images/col_trial_orient_jp_1792475594501.webp',
  'shinodayamashinchi-age-and-looks': '/images/shinodayama_cast_yuri_1792225965491.webp',
  'shinodayamashinchi-tax-guide': '/images/col_tax_calc_1792473971279.webp',
  'shinodayamashinchi-non-alcoholic': '/images/col_non_alcohol_1792473970240.webp',
  'shinodayamashinchi-short-term-work': '/images/col_short_term_1792473989733.webp',
  'shinodayamashinchi-safety-and-security': '/images/col_safety_gate_1792474007202.webp',
  'shinodayamashinchi-kimono-and-makeup': '/images/col_beauty_kimono_1792463653258.webp',
  'shinodayamashinchi-double-work-lifestyle': '/images/col_double_work_jp_1792475554864.webp',
  'shinodayamashinchi-mental-support': '/images/col_mental_care_jp_1792475594172.webp',
  'shinodayamashinchi-search-keywords': '/images/col_search_phone_jp_1792475574840.webp',
  'shinodayamashinchi-obachan-role': '/images/col_obachan_tea_1792474118271.webp',
  'shinodayamashinchi-weekend-shift': '/images/col_weekend_planner_1792475629264.webp',
  'shinodayamashinchi-popular-cast-tips': '/images/col_popular_cast_jp_1792476715216.webp',
  'shinodayamashinchi-student-success': '/images/col_ageless_beauty_1792475612676.webp',
  'shinodayamashinchi-10million-savings': '/images/col_savings_goal_jp_1792476735709.webp',
  'shinodayamashinchi-friends-recruit': '/images/col_bath_detox_jp_1792476829424.webp',
  'shinodayamashinchi-mature-ladies-success': '/images/col_mature_beauty_jp_1792476778964.webp',
  'shinodayamashinchi-dormitory-life-real': '/images/col_cozy_apartment_jp_1792476810515.webp',
  'shinodayamashinchi-daytime-shift-advantage': '/images/col_daytime_clock_jp_1792476810942.webp',
  'shinodayamashinchi-vs-other-night-jobs': '/images/workstyle_guide_hero_1794546577303.webp',
  'shinodayamashinchi-no-resume-quick-trial': '/images/col_quick_trial_essentials_jp_1792476863910.webp',
  'shinodayamashinchi-friendly-support-staff-real': '/images/col_friendly_staff_jp_1792476884275.webp',
  'shinodayamashinchi-resort-style-work-holiday': '/images/col_resort_work_jp_1792476884003.webp',
  'cafe-line-counseling-support-guide': '/images/col_cast_holiday_jp_1792475554095.webp',
  'free-makeup-costume-rental-support': '/images/col_one_day_flow_1792474096539.webp',
  'commute-access-tennoji-namba-guide': '/images/col_goal_roadmap_jp_1792476864281.webp',
  'night-shift-taxi-pickup-safety-system': '/images/col_interview_hacks_jp_1792476795351.webp',
  'sns-privacy-protection-rules': '/images/privacy_phone_discreet_1794375281535.webp',
  'local-travel-work-hotel-support': '/images/col_friends_pair_jp_1792476736438.webp',
  'shift-schedule-app-management-tips': '/images/col_kimono_fabrics_1792474118565.webp',
  'overseas-travel-study-abroad-savings-plan': '/images/col_ryokan_manner_1792465891118.webp',
  'bank-account-hand-cash-safe-management': '/images/col_luxury_beauty_1792474257173.webp',
  'ryokan-culture-japanese-manner-elegance': '/images/col_secure_ryotei_1792475628730.webp',
  'non-alcoholic-juice-smart-hospitality': '/images/col_taiken_prep_1792475646166.webp',
  'shinodayamashinchi-salary-calculation-system': '/images/dorm_bed_area_1794374510713.webp',
  'shinodayamashinchi-street-differences-recruitment': '/images/col_seasonal_flowers_1792465893097.webp',
  'shinodayamashinchi-work-rules-hygiene-safety-standards': '/images/col_easy_yukata_jp_1792476829780.webp',
  'shinodayama-job-guide': '/images/ryokan_working_woman_1792485020272.webp',
  'shinodayamashinchi-work-flow-simulation': '/images/dorm_main_studio_1794374510330.webp',
  'shinodayamashinchi-interview-requirements-documents': '/images/col_official_documents_1792465890547.webp',
  'shinodayamashinchi-dorm-life-support-truth': '/images/dorm_storage_desk_1794374512351.webp',
  'shinodayamashinchi-identity-alibi-safety-measures': '/images/hub_beginner_cast_1792485407920.webp',
  'shinodayama-street-compare': '/images/col_privacy_discretion_1792475612461.webp',
  'shinodayamashinchi-stamina-mental-care-100k': '/images/cast_ayaka_snap_1794475329022.webp',
  'shinodayama-safe-recruitment': '/images/cast_mai_snap_1794475286956.webp',
  'shinodayamashinchi-work-rules-hygiene-no-bath-washing-reality': '/images/hub_experienced_cast_1792485405837.webp',
  'shinodayamashinchi-scout-fraud-avoidance-safe-recruitment': '/images/cast_yuri_snap_1794475308769.webp',
  'shinodayamashinchi-tax-return-sole-proprietor-expenses-guide': '/images/privacy_ryokan_room_1794375281070.webp',
  'shinodayamashinchi-training-lecture-no-practical-exam': '/images/relocation_suitcase_travel_1794374512087.webp',
  'is-shinodayamashinchi-scary-safety-truth': '/images/safety_female_consultation_1794375281375.webp',
  'shinodayamashinchi-customer-demographics-types': '/images/shinodayama_cast_ayaka_1792486845624.webp',
  'first-day-at-shinodayamashinchi-schedule-flow': '/images/waiting_lounge_woman_1794803592646.webp',
  'interview-questions-and-pass-points-guide': '/images/blog_interview_check_jp.webp',
  'what-to-wear-interview-trial-fashion-guide': '/images/station_to_ryokan_access_1794816812051.webp',
  'what-to-bring-first-day-belongings-checklist': '/images/col_bonus_envelope_jp_1792476753315.webp',
  'service-time-minutes-table-turning-mechanism': '/images/blog_course_timer_jp.webp',
  'can-i-work-once-a-week-freedom-shift-truth': '/images/blog_weekly_shift_jp.webp',
  'can-i-do-double-work-without-getting-caught': '/images/col_future_dreams_jp_1792476794603.webp',
  'how-to-quit-penalty-truth-smooth-exit': '/images/blog_smooth_exit_jp.webp',
  'shinodayamashinchi-standby-room-reality': '/images/standby_lounge_interior_1794827974238.webp',
  'shinodayamashinchi-nakaishiki-system-guide': '/images/nakai_support_hallway_1794827974260.webp',
  'shinodayamashinchi-first-day-income-simulation': '/images/cash_daypay_envelope_1794827975388.webp',
  'shinodayamashinchi-tobita-matsushima-comparison': '/images/izumi_ryokan_street_1794827977542.webp',
  'shinodayamashinchi-half-year-rule-shop-choice': '/images/traditional_wood_doorway_1794827976919.webp',
  'shinodayamashinchi-interview-pass-checklist': '/images/interview_meeting_cafe_1794827978936.webp',
  'shinodayamashinchi-20th-holiday-shift-plan': '/images/monthly_schedule_planner_1794827978795.webp',
  'shinodayamashinchi-dormitory-dekasegi-packing': '/images/dormitory_packing_luggage_1794827978756.webp',
  'shinodayamashinchi-side-job-family-privacy': '/images/hanwa_commute_station_1794827979495.webp',
  'shinodayamashinchi-30s-40s-beginner-guide': '/images/mature_elegance_portrait_1794827979790.webp',
  'shinodayamashinchi-looks-body-criteria-guide': '/images/article_looks_style_1794999113478.webp',
  'shinodayamashinchi-slow-hours-guarantee-truth': '/images/article_schedule_income_1794999113133.webp',
  'shinodayamashinchi-legality-safety-compliance-guide': '/images/article_safety_compliance_1794999114141.webp',
  'shinodayamashinchi-age-limit-hiring-criteria': '/images/article_age_interview_jp_1794999132725.webp',
  'shinodayamashinchi-service-scope-rules-guide': '/images/article_hospitality_rules_1794999117545.webp',
  'shinodayamashinchi-period-hygiene-care-guide': '/images/article_hygiene_care_1794999133833.webp',
  'shinodayamashinchi-half-year-rule-quit-guide': '/images/article_half_year_rule_1794999134711.webp',
  'shinodayamashinchi-single-mother-dayshift-guide': '/images/article_mama_dayshift_1794999135116.webp',
  'shinodayamashinchi-access-car-commute-guide': '/images/article_station_commute_1794999135021.webp',
  'shinodayamashinchi-direct-apply-vs-scout-guide': '/images/article_direct_vs_scout_1794999136077.webp',
  'shinodayamashinchi-tattoo-scar-conceal-guide': '/images/article_tattoo_care_jp_1795000238370.webp',
  'shinodayamashinchi-nails-hair-scent-grooming': '/images/article_nails_grooming_jp_1795000239169.webp',
  'shinodayamashinchi-waiting-time-activities-guide': '/images/article_lounge_wait_jp_1795000239578.webp',
  'shinodayamashinchi-married-housewife-tax-dependent': '/images/article_shufufuyo_life_jp_1795000240585.webp',
  'shinodayamashinchi-nomination-free-repeater-system': '/images/article_nomination_nakai_jp_1795000239883.webp',
  'shinodayamashinchi-foreign-guest-language-rules': '/images/article_foreign_guest_rule_jp_1795000254235.webp',
  'shinodayamashinchi-cosmetic-surgery-downtime-shift': '/images/article_beauty_downtime_jp_1795000255214.webp',
  'shinodayamashinchi-no-deductions-fines-truth': '/images/article_zero_deduction_jp_1795000255282.webp',
  'shinodayamashinchi-no-contact-stalker-security': '/images/article_security_exit_quiet_1795000275057.webp',
  'shinodayamashinchi-transition-from-other-nightwork': '/images/article_career_switch_jp_1795000256860.webp',
  'shinodayamashinchi-demerits-unsuitable-truth': '/images/article_pros_cons_jp_1795000853146.webp',
  'shinodayamashinchi-seasonal-busy-slow-calendar': '/images/article_seasonal_calendar_jp_1795000853815.webp',
  'shinodayamashinchi-kyoto-hyogo-nara-wakayama-access': '/images/article_kansai_rail_jp_1795000854103.webp',
  'shinodayamashinchi-vs-papakatsu-chatlady-concafe': '/images/article_safe_compare_jp_1795000854369.webp',
  'shinodayamashinchi-vio-hair-removal-skin-care': '/images/article_skin_care_smooth_jp_1795000854760.webp',
  'shinodayamashinchi-pms-low-dose-pill-balance': '/images/article_pms_pill_care_jp_1795000871295.webp',
  'shinodayamashinchi-rental-credit-card-screening': '/images/article_rental_credit_jp_1795000871621.webp',
  'shinodayamashinchi-visit-only-consultation-guide': '/images/article_kengaku_only_jp_1795000872431.webp',
  'shinodayamashinchi-shy-introvert-conversation-tips': '/images/article_shy_conversation_jp_1795000874480.webp',
  'shinodayamashinchi-graduation-dayjob-exit-plan': '/images/article_graduation_next_jp_1795000873763.webp',
  'shinodayamashinchi-hidden-camera-recording-prevention': '/images/article_camera_security_jp_1795001590292.webp',
  'shinodayamashinchi-bust-size-height-complex-guide': '/images/article_petite_tall_style_jp_1795001590790.webp',
  'shinodayamashinchi-smoking-nonsmoking-environment': '/images/article_clean_air_lounge_jp_1795001591520.webp',
  'shinodayamashinchi-locker-shower-amenities-guide': '/images/article_powder_locker_jp_1795001590890.webp',
  'shinodayamashinchi-glasses-contacts-vision-tips': '/images/article_glasses_onoff_jp_1795001591656.webp',
  'shinodayamashinchi-comeback-after-blank-guide': '/images/article_comeback_blank_jp_1795001613891.webp',
  'shinodayamashinchi-kaigyo-invoice-tax-basics': '/images/article_kaigyo_invoice_jp_1795001613056.webp',
  'shinodayamashinchi-debt-repayment-savings-plan': '/images/article_debt_repayment_jp_1795001614093.webp',
  'shinodayamashinchi-id-documents-privacy-handling': '/images/article_id_privacy_doc_jp_1795001614377.webp',
  'shinodayamashinchi-light-side-income-shift-guide': '/images/article_light_pocket_money_jp_1795001615238.webp',
  'shinodayamashinchi-std-checkup-health-guide': '/images/article_std_health_jp_1795002189517.webp',
  'shinodayamashinchi-atopy-sensitive-skin-allergy': '/images/article_sensitive_skin_jp_1795002190748.webp',
  'shinodayamashinchi-skin-tone-odor-hygiene-care': '/images/article_clean_bodycare_jp_1795002190812.webp',
  'shinodayamashinchi-pregnancy-postpartum-return-guide': '/images/article_postpartum_care_jp_1795002191942.webp',
  'shinodayamashinchi-shorthair-wig-extension-guide': '/images/article_shorthair_style_jp_1795002213017.webp',
  'shinodayamashinchi-braces-aligners-dental-guide': '/images/article_dental_aligner_jp_1795002191955.webp',
  'shinodayamashinchi-emergency-nakai-blacklist-safety': '/images/article_nakai_safety_jp_1795002193973.webp',
  'shinodayamashinchi-guest-privacy-conversation-guard': '/images/article_privacy_talk_jp_1795002194219.webp',
  'shinodayamashinchi-fulltime-health-insurance-pension': '/images/article_insurance_pension_jp_1795002194314.webp',
  'jr-shinodayama-station-shopping-convenience-guide': '/images/article_station_shops_jp_1795002193812.webp',
  'shinodayamashinchi-living-with-parents-privacy-guide': '/images/article_parents_home_jp_1795002845348.webp',
  'shinodayamashinchi-cohabiting-boyfriend-privacy-rules': '/images/article_partner_privacy_jp_1795002845022.webp',
  'shinodayamashinchi-trial-only-decline-guide': '/images/article_trial_decision_jp_1795002846275.webp',
  'shinodayamashinchi-line-inquiry-reschedule-template': '/images/article_line_reschedule_jp_1795002846200.webp',
  'shinodayamashinchi-cast-relationships-no-factions': '/images/article_lounge_harmony_jp_1795002847339.webp',
  'shinodayamashinchi-15min-vs-long-course-comparison': '/images/article_course_pace_jp_1795002847743.webp',
  'shinodayamashinchi-second-shift-first-month-guide': '/images/article_first_month_step_jp_1795002848591.webp',
  'shinodayamashinchi-dayshift-vs-nightshift-comparison': '/images/article_day_night_shift_jp_1795002848539.webp',
  'shinodayamashinchi-vs-takii-imazato-comparison': '/images/article_osaka_shinchi_cmp_jp_1795002849602.webp',
  'shinodayamashinchi-kix-shinosaka-namba-access': '/images/article_kansai_transit_jp_1795002849597.webp',
  'shinodayamashinchi-acquaintance-guest-ng-prevention': '/images/article_ng_guard_jp_1795007126762.webp',
  'shinodayamashinchi-ekasegi-extend-early-return': '/images/article_ekasegi_flex_jp_1795007127245.webp',
  'shinodayamashinchi-stand-vs-ryokan-waiting-comparison': '/images/article_stand_ryokan_jp_1795007127959.webp',
  'shinodayamashinchi-short-shift-late-early-leave': '/images/article_short_shift_jp_1795007128702.webp',
  'shinodayamashinchi-20th-holiday-payday-shift-strategy': '/images/article_holiday_strategy_jp_1795007128671.webp',
  'shinodayamashinchi-hourly-guarantee-conditions-truth': '/images/article_guarantee_rules_jp_1795007129776.webp',
  'shinodayamashinchi-vs-soap-health-pinsaro-comparison': '/images/article_experience_switch_jp_1795007129506.webp',
  'shinodayamashinchi-multi-job-other-area-rules': '/images/article_multijob_balance_jp_1795007131591.webp',
  'shinodayamashinchi-nakai-staff-recruitment-guide': '/images/nakai_staff_jp_1795022672264.webp',
  'shinodayamashinchi-emergency-contact-privacy-deletion': '/images/privacy_guarantee_jp_1795022673127.webp',
  'shinodayamashinchi-no-panel-photo-no-diary-privacy': '/images/no_panel_photo_jp_1795022673371.webp',
  'shinodayamashinchi-same-day-apply-interview-trial-schedule': '/images/same_day_trial_jp_1795022674805.webp',
  'shinodayamashinchi-same-day-absence-shift-change-manner': '/images/shift_notice_jp_1795022673915.webp',
  'shinodayamashinchi-work-costume-sizes-rental-guide': '/images/costume_size_jp_1795022675879.webp',
  'shinodayamashinchi-holiday-monthly-spot-shift-guide': '/images/spot_work_jp_1795022676418.webp',
  'shinodayamashinchi-guest-welcome-sendoff-hospitality': '/images/guest_welcome_jp_1795022677235.webp',
  'shinodayamashinchi-age-20-japanese-nationality-eligibility': '/images/eligibility_id_jp_1795022677719.webp',
  'shinodayamashinchi-restart-after-divorce-marriage-savings': '/images/fresh_start_jp_1795022678759.webp',
  'shinodayamashinchi-rumors-vs-reality-reviews': '/images/blog_rumors_reality_jp.webp',
  'shinodayamashinchi-quit-anytime-trial-decline': '/images/blog_quit_freedom_jp.webp',
  'shinodayamashinchi-year-end-new-year-bonus-guide': '/images/blog_newyear_bonus_jp.webp',
  'shinodayamashinchi-real-take-home-pay-expenses': '/images/blog_takehome_pay_jp.webp',
  'shinodayamashinchi-interview-clothes-checklist': '/images/blog_interview_prep_jp.webp',
  'shinodayamashinchi-best-days-times-rainy-season': '/images/blog_busy_days_rain_jp.webp',
  'shinodayamashinchi-apply-with-friend-interview-guide': '/images/blog_friends_visit_jp.webp',
  'shinodayamashinchi-car-commute-parking-privacy-guide': '/images/blog_car_commute_jp.webp',
  'shinodayamashinchi-age-20-rule-preparing-before-birthday': '/images/blog_age_twenty_prep_jp.webp',
  'shinodayamashinchi-shinkansen-nightbus-ekasegi-packing': '/images/blog_suitcase_travel_jp.webp',
  'shinodayamashinchi-tobita-matsushima-comparison-guide': '/images/blog_osaka_shinchi_map_jp.webp',
  'shinodayamashinchi-my-number-tax-company-privacy': '/images/blog_tax_stealth_desk_jp.webp',
  'shinodayamashinchi-mom-kindergarten-pickup-day-routine': '/images/blog_mom_day_planner_jp.webp',
  'shinodayamashinchi-first-time-15min-room-flow': '/images/blog_ryokan_room_tea_jp.webp',
  'shinodayamashinchi-winter-cold-heating-care-guide': '/images/blog_winter_warm_lounge_jp.webp',
  'shinodayamashinchi-interview-rejection-reasons-pass-tips': '/images/blog_interview_mirror_jp.webp',
  'shinodayamashinchi-line-consult-questions-list': '/images/blog_line_memo_cafe_jp.webp',
  'shinodayamashinchi-phone-gps-location-privacy-guide': '/images/blog_smartphone_privacy_jp.webp',
  'shinodayamashinchi-skin-whitening-makeup-lighting-tips': '/images/blog_ryokan_vanity_makeup_jp.webp',
  'shinodayamashinchi-target-savings-50man-100man-pace': '/images/blog_savings_envelope_goal_jp.webp',
  'shinodayamashinchi-dependent-scholarship-allowance-limit': '/images/blog_fuyou_budget_notebook_jp.webp',
  'shinodayamashinchi-last-train-tennoji-wakayama-route': '/images/blog_hanwa_evening_station_jp.webp',
  'shinodayamashinchi-between-jobs-short-term-plan': '/images/blog_career_break_coffee_jp.webp',
  'shinodayamashinchi-long-course-45-60min-pacing': '/images/blog_ryokan_long_course_jp.webp',
  'shinodayamashinchi-trial-shift-same-day-pay-rules': '/images/blog_trial_cash_envelope_jp.webp',
  'shinodayamashinchi-summer-heat-sweat-humidity-care': '/images/blog_summer_care_pouch_jp.webp',
  'shinodayamashinchi-unspoken-manners-standby-etiquette': '/images/blog_standby_courtesy_tea_jp.webp',
  'shinodayamashinchi-reentry-half-year-rule-after-quitting': '/images/blog_calm_return_calendar_jp.webp',
  'shinodayamashinchi-handling-personal-guest-questions': '/images/blog_smiling_chat_teatime_jp.webp',
  'shinodayamashinchi-dialect-standard-japanese-guest-impression': '/images/blog_kansai_trip_window_jp.webp',
  'shinodayamashinchi-street-atmosphere-tour-checklist': '/images/blog_shop_tour_notes_jp.webp',
  'shinodayamashinchi-introvert-pacing-guest-limit': '/images/blog_calm_rest_break_jp.webp',
  'shinodayamashinchi-staff-gender-support-environment': '/images/blog_female_staff_support_jp.webp',
  'shinodayamashinchi-same-day-spot-urgent-cash-truth': '/images/blog_urgent_wallet_plan_jp.webp',
  'shinodayamashinchi-meeting-guest-on-train-privacy': '/images/blog_commute_glasses_mask_jp.webp',
  'shinodayamashinchi-nail-pierce-accessories-rules': '/images/blog_short_nail_care_jp.webp',
  'shinodayamashinchi-ekasegi-dorm-vs-hotel-cost-comparison': '/images/blog_dorm_studio_room_jp.webp',
  'shinodayamashinchi-slow-day-waiting-mindset-guarantee': '/images/blog_quiet_reading_wait_jp.webp',
  'shinodayamashinchi-too-good-to-be-true-recruit-red-flags': '/images/blog_safe_recruit_check_jp.webp',
  'shinodayamashinchi-explaining-extra-income-to-family-boyfriend': '/images/blog_modest_lifestyle_home_jp.webp',
  'shinodayamashinchi-interview-timing-before-start-date': '/images/blog_early_plan_calendar_jp.webp',
  'shinodayamashinchi-first-day-awkward-silence-conversation': '/images/blog_calm_tea_hospitality_jp.webp',
  'shinodayamashinchi-hair-damage-bleach-color-appearance': '/images/blog_hair_clip_vanity_jp.webp',
  'shinodayamashinchi-izumi-area-safety-living-convenience': '/images/blog_izumi_station_walk_jp.webp',
  'shinodayamashinchi-quit-kyabakura-girlsbar-comparison': '/images/blog_alcohol_free_relax_jp.webp',
  'shinodayamashinchi-interview-no-resume-photo-reasons': '/images/blog_simple_id_check_jp.webp',
  'shinodayamashinchi-scratches-hickeys-marks-prevention': '/images/blog_gentle_skin_care_jp.webp',
  'shinodayamashinchi-night-owl-vs-morning-shift-lifestyle': '/images/blog_morning_rhythm_clock_jp.webp',
  'shinodayamashinchi-daily-cash-budgeting-envelopes': '/images/blog_cash_envelope_budget_jp.webp',
  'shinodayamashinchi-declining-uncomfortable-guest-requests': '/images/blog_ryokan_safe_corridor_jp.webp',
  'shinodayamashinchi-overcoming-first-day-nerves': '/images/blog_first_day_calm_tea_jp.webp',
  'shinodayamashinchi-natural-fragrance-deodorant-etiquette': '/images/blog_clean_soap_scent_jp.webp',
  'shinodayamashinchi-choosing-between-shops-questions': '/images/blog_shop_comparison_desk_jp.webp',
  'shinodayamashinchi-working-while-job-hunting-students': '/images/blog_jobhunt_student_desk_jp.webp',
  'shinodayamashinchi-returning-after-other-area-short-stay': '/images/blog_osaka_train_return_jp.webp',
  'shinodayamashinchi-staying-hydrated-restroom-breaks': '/images/blog_breakroom_tea_snack_jp.webp',
  'shinodayamashinchi-bank-loan-apartment-rental-proof': '/images/blog_apartment_key_hope_jp.webp',
  'shinodayamashinchi-second-visit-repeater-hospitality': '/images/blog_ryokan_genkan_sendoff_jp.webp',
  'shinodayamashinchi-weekend-saturday-sunday-crowd-rhythm': '/images/blog_weekend_schedule_cafe_jp.webp',
  'shinodayamashinchi-handling-mail-tax-documents-at-home': '/images/blog_private_mail_folder_jp.webp',
  'shinodayamashinchi-age-verification-why-strict': '/images/blog_twenty_age_policy_jp.webp',
  'shinodayamashinchi-remote-ekasegi-meals-cooking-guide': '/images/blog_dorm_meal_life_jp.webp',
  'shinodayamashinchi-makeup-touchup-pouch-essentials': '/images/blog_mini_touchup_pouch_jp.webp',
  'shinodayamashinchi-fake-alibi-job-for-friends-family': '/images/blog_natural_weekend_alibi_jp.webp',
  'shinodayamashinchi-first-month-vs-third-month-earnings': '/images/blog_steady_growth_desk_jp.webp',
  'shinodayamashinchi-footwear-sandals-boots-rules': '/images/blog_footwear_slippers_jp.webp',
  'shinodayamashinchi-older-or-drunk-guest-etiquette': '/images/blog_calm_hospitality_tray_jp.webp',
  'shinodayamashinchi-rainy-typhoon-weather-commute-shifts': '/images/blog_rainy_day_window_jp.webp',
  'shinodayamashinchi-sending-luggage-delivery-before-ekasegi': '/images/blog_light_ekasegi_luggage_jp.webp',
  'shinodayamashinchi-choosing-stage-name-nickname-tips': '/images/blog_choosing_nickname_desk_jp.webp',
  'shinodayamashinchi-beginner-work-and-prep-guide': '/images/blog_mikaiken_guide_jp.webp',
  'shinodayamashinchi-job-details-for-beginners': '/images/blog_oshigoto_ryokan_jp.webp',
  'shinodayamashinchi-apply-to-start-flow': '/images/blog_apply_steps_cafe_jp.webp',
  'shinodayamashinchi-first-interview-prep-and-questions': '/images/blog_interview_dialogue_jp.webp',
  'shinodayamashinchi-ten-things-to-know-before-working': '/images/blog_ten_checklist_desk_jp.webp',
  'shinodayamashinchi-beginner-job-selection-checkpoints': '/images/blog_shop_compare_checklist_jp.webp',
  'shinodayamashinchi-pre-apply-anxiety-checklist': '/images/blog_anxiety_relief_lounge_jp.webp',
  'shinodayamashinchi-mikaiken-hajimete-basics': '/images/blog_beginner_basics_jp.webp',
  'shinodayamashinchi-hajimete-ichinichi-schedule': '/images/blog_first_day_schedule_jp.webp',
  'shinodayamashinchi-hajimete-fuan-nanasen': '/images/blog_beginner_worries_jp.webp',
  'shinodayamashinchi-mikaiken-mensetsu-junbi': '/images/blog_interview_prep_items_jp.webp',
  'shinodayamashinchi-iseki-kakunin-point': '/images/blog_iseki_kakunin_jp.webp',
  'shinodayamashinchi-keikensha-omise-erabi-5points': '/images/blog_omise_erabi_5points_jp.webp',
  'shinodayamashinchi-iseki-timing-guide': '/images/blog_iseki_timing_jp.webp',
  'shinodayamashinchi-omise-hatarakiyasusa-chigai': '/images/blog_omise_hatarakiyasusa_jp.webp',
  'shinodayamashinchi-mikaiken-taikendan': '/images/blog_mikaiken_taikendan_jp.webp',
  'shinodayamashinchi-hajimete-shukkin-taikendan': '/images/blog_first_shift_feelings_jp.webp',
  'shinodayamashinchi-taigyosyu-iseki-taikendan': '/images/blog_iseki_taikendan_jp.webp',
  'shinodayamashinchi-work-private-ryouritsu': '/images/blog_work_private_balance_jp.webp',
  'shinodayamashinchi-ningenkankei-kakunin-point': '/images/blog_workplace_staff_support_jp.webp',
  'shinodayamashinchi-habatsu-ningenkankei-check': '/images/blog_workplace_no_factions_jp.webp',
  'shinodayamashinchi-shokuba-erabi-jibun-ni-au': '/images/blog_workplace_shop_match_jp.webp',
  'shinodayamashinchi-access-hajimete-guide': '/images/blog_commute_first_visit_access_jp.webp',
  'shinodayamashinchi-station-to-shop-commute': '/images/blog_commute_station_walk_jp.webp',
  'shinodayamashinchi-enpou-tsukin-dekasegi-ryou': '/images/blog_commute_far_dekasegi_jp.webp',
  'shinodayamashinchi-shigoto-naiyou-kaisetsu': '/images/blog_job_overview_beginner_jp.webp',
  'shinodayamashinchi-shukkin-taikin-kihon-nagare': '/images/blog_job_shift_flow_jp.webp',
  'shinodayamashinchi-shigoto-kinmukankyou-guide': '/images/blog_job_work_environment_jp.webp',
  'shinodayamashinchi-shigotochu-kakunin-soudan': '/images/blog_job_during_shift_support_jp.webp',
  'shinodayamashinchi-okyuuryou-shikumi-kaisetsu': '/images/blog_salary_system_explain_jp.webp',
  'shinodayamashinchi-okyuuryou-shitsumon-nanasen': '/images/blog_salary_seven_questions_jp.webp',
  'shinodayamashinchi-kyuujin-okyuuryou-chuuipoint': '/images/blog_salary_recruit_caution_jp.webp',
  'shinodayamashinchi-okyuuryou-koukaishinai-kakunin': '/images/blog_salary_no_regret_prep_jp.webp',
  'shinodayamashinchi-taiguu-kakunin-point': '/images/blog_benefits_wardrobe_jp.webp',
  'shinodayamashinchi-hatarakiyasui-taiguu-koumoku': '/images/blog_benefits_amenities_card_jp.webp',
  'shinodayamashinchi-taiguu-tadashiku-kakunin': '/images/blog_benefits_terms_card_jp.webp',
  'shinodayamashinchi-shuuichi-kinmunissuu-point': '/images/blog_workstyle_flex_planner_jp.webp',
  'shinodayamashinchi-tanjikan-kinmu-hatarakikata': '/images/blog_workstyle_short_time_card_jp.webp',
  'shinodayamashinchi-hirushoku-gakkou-ryouritsu': '/images/blog_workstyle_double_life_card_jp.webp',
  'shinodayamashinchi-kyuuna-yotei-shift-soudan': '/images/blog_workstyle_shift_consult_card_jp.webp',
  'shinodayamashinchi-mibare-taisaku-kakunin': '/images/blog_privacy_discreet_care_jp.webp',
  'shinodayamashinchi-kazoku-yuujin-naisho-kakunin': '/images/blog_privacy_family_guard_card_jp.webp',
  'shinodayamashinchi-sns-shashin-mimoto-taisaku': '/images/blog_privacy_sns_photo_card_jp.webp',
  'shinodayamashinchi-kojinjouhou-kanri-kakunin': '/images/blog_privacy_document_safe_card_jp.webp',
  'shinodayamashinchi-anshin-hataraku-kakunin': '/images/col_night_sky_relax_1792465892144.webp',
  'shinodayamashinchi-hajimete-trouble-taisaku': '/images/blog_safety_prevention_card_jp.webp',
  'shinodayamashinchi-komattatoki-soudan-taisei': '/images/blog_safety_helpline_card_jp.webp',
  'shinodayamashinchi-omise-erabi-7points': '/images/blog_shops_select_checklist_jp.webp',
  'shinodayamashinchi-kyuujin-igai-omise-kakunin': '/images/blog_shops_beyond_listing_card_jp.webp',
  'shinodayamashinchi-jibunniatta-omise-checklist': '/images/blog_shops_fit_checklist_card_jp.webp',
  'shinodayamashinchi-shuukyakuryoku-omise-kakunin': '/images/blog_shops_customer_flow_card_jp.webp',
  'shinodayamashinchi-hajimete-hitsuyou-support': '/images/blog_support_beginner_care_card_jp.webp',
  'shinodayamashinchi-oubomai-soudan-merit': '/images/blog_support_preconsult_card_jp.webp',
  'shinodayamashinchi-hatarakihajime-support-taisei': '/images/blog_support_ongoing_help_card_jp.webp',
  'shinodayamashinchi-dekasegi-kangaeru-kakunin': '/images/blog_dorm_ekasegi_room_jp.webp',
  'shinodayamashinchi-ryoutsuki-kyuujin-point': '/images/blog_dorm_housing_check_card_jp.webp',
  'shinodayamashinchi-hajimete-dekasegi-mochimono': '/images/blog_dorm_packing_card_jp.webp',
  'shinodayamashinchi-enpou-seikatsu-kinmu-kangaekata': '/images/blog_dorm_distant_life_card_jp.webp',
  'shinodayamashinchi-oubo-houhou-mensetsu-nagare': '/images/blog_interview_cafe_talk_jp.webp',
  'shinodayamashinchi-mensetsu-kikarerukoto-guide': '/images/blog_interview_questions_card_jp.webp',
  'shinodayamashinchi-oubomai-shitsumon-jussen': '/images/blog_interview_ten_qa_card_jp.webp',
  'shinodayamashinchi-oubo-hitsuyoumono-junbi': '/images/blog_interview_id_prep_card_jp.webp',
  'shinodayamashinchi-kyuujin-yokuaru-shitsumon-matome': '/images/blog_faq_summary_card_jp.webp',
  'shinodayamashinchi-mikaiken-ooi-shitsumon-kaitou': '/images/blog_faq_beginner_qa_card_jp.webp',
  'shinodayamashinchi-oubomai-fuan-gimon-kaishou': '/images/blog_faq_anxiety_clear_card_jp.webp',
  'shinodayamashinchi-shotaimen-kaiwa-kotsu': '/images/blog_hospitality_first_talk_card_jp.webp',
  'shinodayamashinchi-kaiwa-nigate-tsudzukeru-point': '/images/blog_hospitality_listen_card_jp.webp',
  'shinodayamashinchi-mataaitai-sekkyaku-kihon': '/images/blog_hospitality_care_basics_card_jp.webp',
  'shinodayamashinchi-sekkyaku-daiichi-inshou': '/images/blog_hospitality_impression_card_jp.webp',
  'shinodayamashinchi-repeat-sekkyaku-kangaekata': '/images/blog_repeat_trust_card_jp.webp',
  'shinodayamashinchi-mataaitai-ishiki-5points': '/images/blog_repeat_five_tips_card_jp.webp',
  'shinodayamashinchi-shimei-sairaiten-sekkyaku-point': '/images/blog_repeat_natural_style_card_jp.webp',
  'shinodayamashinchi-sekkyaku-furikaerikata': '/images/blog_repeat_reflection_card_jp.webp',
  'shinodayamashinchi-hajimete-makeup-midashinami': '/images/col_skincare_cosmetics_1792465892294.webp',
  'shinodayamashinchi-kouinshou-hair-makeup-point': '/images/blog_beauty_hair_card_jp.webp',
  'shinodayamashinchi-shukkinmae-midashinami-checklist': '/images/blog_beauty_checklist_card_jp.webp',
  'shinodayamashinchi-biyou-nigate-midashinami-kihon': '/images/col_aroma_relax_1792474257103.webp',
  'shinodayamashinchi-hatsushukkin-mochimono-list': '/images/blog_prep_bag_list_card_jp.webp',
  'shinodayamashinchi-hajimete-toujitsu-nagare': '/images/blog_prep_day_flow_card_jp.webp',
  'shinodayamashinchi-oubomai-anshin-checklist': '/images/blog_prep_precheck_card_jp.webp',
  'shinodayamashinchi-hajimerumae-kibou-jouken': '/images/blog_prep_goals_card_jp.webp',
  'shinodayamashinchi-yametai-taitenmae-kakunin': '/images/blog_quit_before_card_jp.webp',
  'shinodayamashinchi-omise-yameru-tsutaekata': '/images/blog_quit_howto_talk_card_jp.webp',
  'shinodayamashinchi-taitenji-okyuuryou-seisan': '/images/blog_quit_final_pay_card_jp.webp',
  'shinodayamashinchi-taitenmae-taiyohin-henkyaku': '/images/blog_quit_return_items_card_jp.webp',
  'shinodayamashinchi-tsugi-omise-iseki-chuui': '/images/blog_quit_next_step_card_jp.webp',
};

// All available 100% verified authentic Japanese photographic assets
export const ALL_JAPANESE_PHOTO_ASSETS: string[] = [
  '/images/shinodayama_cast_mai_1792225964470.webp',
  '/images/shinodayama_advisor_sakura_1792225964799.webp',
  '/images/shinodayama_hero_banner_1792225964954.webp',
  '/images/col_salary_yen_1792463652387.webp',
  '/images/col_privacy_safe_1792463653857.webp',
  '/images/col_dorm_interior_1792463651469.webp',
  '/images/col_interview_counseling_jp_1792475575633.webp',
  '/images/col_trial_orient_jp_1792475594501.webp',
  '/images/shinodayama_cast_yuri_1792225965491.webp',
  '/images/col_tax_calc_1792473971279.webp',
  '/images/col_non_alcohol_1792473970240.webp',
  '/images/col_short_term_1792473989733.webp',
  '/images/col_safety_gate_1792474007202.webp',
  '/images/col_beauty_kimono_1792463653258.webp',
  '/images/col_double_work_jp_1792475554864.webp',
  '/images/col_mental_care_jp_1792475594172.webp',
  '/images/col_search_phone_jp_1792475574840.webp',
  '/images/col_obachan_tea_1792474118271.webp',
  '/images/col_weekend_planner_1792475629264.webp',
  '/images/col_popular_cast_jp_1792476715216.webp',
  '/images/col_ageless_beauty_1792475612676.webp',
  '/images/col_savings_goal_jp_1792476735709.webp',
  '/images/col_bath_detox_jp_1792476829424.webp',
  '/images/col_mature_beauty_jp_1792476778964.webp',
  '/images/col_cozy_apartment_jp_1792476810515.webp',
  '/images/col_daytime_clock_jp_1792476810942.webp',
  '/images/workstyle_guide_hero_1794546577303.webp',
  '/images/col_quick_trial_essentials_jp_1792476863910.webp',
  '/images/col_friendly_staff_jp_1792476884275.webp',
  '/images/col_resort_work_jp_1792476884003.webp',
  '/images/col_cast_holiday_jp_1792475554095.webp',
  '/images/col_one_day_flow_1792474096539.webp',
  '/images/col_goal_roadmap_jp_1792476864281.webp',
  '/images/col_interview_hacks_jp_1792476795351.webp',
  '/images/privacy_phone_discreet_1794375281535.webp',
  '/images/col_friends_pair_jp_1792476736438.webp',
  '/images/col_kimono_fabrics_1792474118565.webp',
  '/images/col_ryokan_manner_1792465891118.webp',
  '/images/col_luxury_beauty_1792474257173.webp',
  '/images/col_secure_ryotei_1792475628730.webp',
  '/images/col_taiken_prep_1792475646166.webp',
  '/images/dorm_bed_area_1794374510713.webp',
  '/images/col_easy_yukata_jp_1792476829780.webp',
  '/images/ryokan_working_woman_1792485020272.webp',
  '/images/dorm_main_studio_1794374510330.webp',
  '/images/col_official_documents_1792465890547.webp',
  '/images/dorm_storage_desk_1794374512351.webp',
  '/images/hub_beginner_cast_1792485407920.webp',
  '/images/col_privacy_discretion_1792475612461.webp',
  '/images/cast_ayaka_snap_1794475329022.webp',
  '/images/cast_mai_snap_1794475286956.webp',
  '/images/hub_experienced_cast_1792485405837.webp',
  '/images/cast_yuri_snap_1794475308769.webp',
  '/images/privacy_ryokan_room_1794375281070.webp',
  '/images/relocation_suitcase_travel_1794374512087.webp',
  '/images/safety_female_consultation_1794375281375.webp',
  '/images/shinodayama_cast_ayaka_1792486845624.webp',
  '/images/waiting_lounge_woman_1794803592646.webp',
  '/images/station_to_ryokan_access_1794816812051.webp',
  '/images/col_bonus_envelope_jp_1792476753315.webp',
  '/images/col_future_dreams_jp_1792476794603.webp',
  '/images/standby_lounge_interior_1794827974238.webp',
  '/images/nakai_support_hallway_1794827974260.webp',
  '/images/cash_daypay_envelope_1794827975388.webp',
  '/images/izumi_ryokan_street_1794827977542.webp',
  '/images/traditional_wood_doorway_1794827976919.webp',
  '/images/interview_meeting_cafe_1794827978936.webp',
  '/images/monthly_schedule_planner_1794827978795.webp',
  '/images/dormitory_packing_luggage_1794827978756.webp',
  '/images/hanwa_commute_station_1794827979495.webp',
  '/images/mature_elegance_portrait_1794827979790.webp',
  '/images/article_looks_style_1794999113478.webp',
  '/images/article_schedule_income_1794999113133.webp',
  '/images/article_safety_compliance_1794999114141.webp',
  '/images/article_age_interview_jp_1794999132725.webp',
  '/images/article_hospitality_rules_1794999117545.webp',
  '/images/article_hygiene_care_1794999133833.webp',
  '/images/article_half_year_rule_1794999134711.webp',
  '/images/article_mama_dayshift_1794999135116.webp',
  '/images/article_station_commute_1794999135021.webp',
  '/images/article_direct_vs_scout_1794999136077.webp',
  '/images/article_tattoo_care_jp_1795000238370.webp',
  '/images/article_nails_grooming_jp_1795000239169.webp',
  '/images/article_lounge_wait_jp_1795000239578.webp',
  '/images/article_shufufuyo_life_jp_1795000240585.webp',
  '/images/article_nomination_nakai_jp_1795000239883.webp',
  '/images/article_foreign_guest_rule_jp_1795000254235.webp',
  '/images/article_beauty_downtime_jp_1795000255214.webp',
  '/images/article_zero_deduction_jp_1795000255282.webp',
  '/images/article_security_exit_quiet_1795000275057.webp',
  '/images/article_career_switch_jp_1795000256860.webp',
  '/images/article_pros_cons_jp_1795000853146.webp',
  '/images/article_seasonal_calendar_jp_1795000853815.webp',
  '/images/article_kansai_rail_jp_1795000854103.webp',
  '/images/article_safe_compare_jp_1795000854369.webp',
  '/images/article_skin_care_smooth_jp_1795000854760.webp',
  '/images/article_pms_pill_care_jp_1795000871295.webp',
  '/images/article_rental_credit_jp_1795000871621.webp',
  '/images/article_kengaku_only_jp_1795000872431.webp',
  '/images/article_shy_conversation_jp_1795000874480.webp',
  '/images/article_graduation_next_jp_1795000873763.webp',
  '/images/article_camera_security_jp_1795001590292.webp',
  '/images/article_petite_tall_style_jp_1795001590790.webp',
  '/images/article_clean_air_lounge_jp_1795001591520.webp',
  '/images/article_powder_locker_jp_1795001590890.webp',
  '/images/article_glasses_onoff_jp_1795001591656.webp',
  '/images/article_comeback_blank_jp_1795001613891.webp',
  '/images/article_kaigyo_invoice_jp_1795001613056.webp',
  '/images/article_debt_repayment_jp_1795001614093.webp',
  '/images/article_id_privacy_doc_jp_1795001614377.webp',
  '/images/article_light_pocket_money_jp_1795001615238.webp',
  '/images/article_std_health_jp_1795002189517.webp',
  '/images/article_sensitive_skin_jp_1795002190748.webp',
  '/images/article_clean_bodycare_jp_1795002190812.webp',
  '/images/article_postpartum_care_jp_1795002191942.webp',
  '/images/article_shorthair_style_jp_1795002213017.webp',
  '/images/article_dental_aligner_jp_1795002191955.webp',
  '/images/article_nakai_safety_jp_1795002193973.webp',
  '/images/article_privacy_talk_jp_1795002194219.webp',
  '/images/article_insurance_pension_jp_1795002194314.webp',
  '/images/article_station_shops_jp_1795002193812.webp',
  '/images/article_parents_home_jp_1795002845348.webp',
  '/images/article_partner_privacy_jp_1795002845022.webp',
  '/images/article_trial_decision_jp_1795002846275.webp',
  '/images/article_line_reschedule_jp_1795002846200.webp',
  '/images/article_lounge_harmony_jp_1795002847339.webp',
  '/images/article_course_pace_jp_1795002847743.webp',
  '/images/article_first_month_step_jp_1795002848591.webp',
  '/images/article_day_night_shift_jp_1795002848539.webp',
  '/images/article_osaka_shinchi_cmp_jp_1795002849602.webp',
  '/images/article_kansai_transit_jp_1795002849597.webp',
  '/images/article_ng_guard_jp_1795007126762.webp',
  '/images/article_ekasegi_flex_jp_1795007127245.webp',
  '/images/article_stand_ryokan_jp_1795007127959.webp',
  '/images/article_short_shift_jp_1795007128702.webp',
  '/images/article_holiday_strategy_jp_1795007128671.webp',
  '/images/article_guarantee_rules_jp_1795007129776.webp',
  '/images/article_experience_switch_jp_1795007129506.webp',
  '/images/article_multijob_balance_jp_1795007131591.webp',
  '/images/nakai_staff_jp_1795022672264.webp',
  '/images/privacy_guarantee_jp_1795022673127.webp',
  '/images/no_panel_photo_jp_1795022673371.webp',
  '/images/same_day_trial_jp_1795022674805.webp',
  '/images/shift_notice_jp_1795022673915.webp',
  '/images/costume_size_jp_1795022675879.webp',
  '/images/spot_work_jp_1795022676418.webp',
  '/images/guest_welcome_jp_1795022677235.webp',
  '/images/eligibility_id_jp_1795022677719.webp',
  '/images/fresh_start_jp_1795022678759.webp',
  '/images/blog_rumors_reality_jp.webp',
  '/images/blog_quit_freedom_jp.webp',
  '/images/blog_newyear_bonus_jp.webp',
  '/images/blog_takehome_pay_jp.webp',
  '/images/blog_interview_prep_jp.webp',
  '/images/blog_busy_days_rain_jp.webp',
  '/images/blog_friends_visit_jp.webp',
  '/images/blog_car_commute_jp.webp',
  '/images/blog_age_twenty_prep_jp.webp',
  '/images/blog_suitcase_travel_jp.webp',
  '/images/blog_osaka_shinchi_map_jp.webp',
  '/images/blog_tax_stealth_desk_jp.webp',
  '/images/blog_mom_day_planner_jp.webp',
  '/images/blog_ryokan_room_tea_jp.webp',
  '/images/blog_winter_warm_lounge_jp.webp',
  '/images/blog_interview_mirror_jp.webp',
  '/images/blog_line_memo_cafe_jp.webp',
  '/images/blog_smartphone_privacy_jp.webp',
  '/images/blog_ryokan_vanity_makeup_jp.webp',
  '/images/blog_savings_envelope_goal_jp.webp',
  '/images/blog_fuyou_budget_notebook_jp.webp',
  '/images/blog_hanwa_evening_station_jp.webp',
  '/images/blog_career_break_coffee_jp.webp',
  '/images/blog_ryokan_long_course_jp.webp',
  '/images/blog_trial_cash_envelope_jp.webp',
  '/images/blog_summer_care_pouch_jp.webp',
  '/images/blog_standby_courtesy_tea_jp.webp',
  '/images/blog_calm_return_calendar_jp.webp',
  '/images/blog_smiling_chat_teatime_jp.webp',
  '/images/blog_kansai_trip_window_jp.webp',
  '/images/blog_shop_tour_notes_jp.webp',
  '/images/blog_calm_rest_break_jp.webp',
  '/images/blog_female_staff_support_jp.webp',
  '/images/blog_urgent_wallet_plan_jp.webp',
  '/images/blog_commute_glasses_mask_jp.webp',
  '/images/blog_short_nail_care_jp.webp',
  '/images/blog_dorm_studio_room_jp.webp',
  '/images/blog_quiet_reading_wait_jp.webp',
  '/images/blog_safe_recruit_check_jp.webp',
  '/images/blog_modest_lifestyle_home_jp.webp',
  '/images/blog_early_plan_calendar_jp.webp',
  '/images/blog_calm_tea_hospitality_jp.webp',
  '/images/blog_hair_clip_vanity_jp.webp',
  '/images/blog_izumi_station_walk_jp.webp',
  '/images/blog_alcohol_free_relax_jp.webp',
  '/images/blog_simple_id_check_jp.webp',
  '/images/blog_gentle_skin_care_jp.webp',
  '/images/blog_morning_rhythm_clock_jp.webp',
  '/images/blog_cash_envelope_budget_jp.webp',
  '/images/blog_ryokan_safe_corridor_jp.webp',
  '/images/blog_first_day_calm_tea_jp.webp',
  '/images/blog_clean_soap_scent_jp.webp',
  '/images/blog_shop_comparison_desk_jp.webp',
  '/images/blog_jobhunt_student_desk_jp.webp',
  '/images/blog_osaka_train_return_jp.webp',
  '/images/blog_breakroom_tea_snack_jp.webp',
  '/images/blog_apartment_key_hope_jp.webp',
  '/images/blog_ryokan_genkan_sendoff_jp.webp',
  '/images/blog_weekend_schedule_cafe_jp.webp',
  '/images/blog_private_mail_folder_jp.webp',
  '/images/blog_twenty_age_policy_jp.webp',
  '/images/blog_dorm_meal_life_jp.webp',
  '/images/blog_mini_touchup_pouch_jp.webp',
  '/images/blog_natural_weekend_alibi_jp.webp',
  '/images/blog_steady_growth_desk_jp.webp',
  '/images/blog_footwear_slippers_jp.webp',
  '/images/blog_calm_hospitality_tray_jp.webp',
  '/images/blog_rainy_day_window_jp.webp',
  '/images/blog_light_ekasegi_luggage_jp.webp',
  '/images/blog_choosing_nickname_desk_jp.webp',
  '/images/blog_mikaiken_guide_jp.webp',
  '/images/blog_oshigoto_ryokan_jp.webp',
  '/images/blog_apply_steps_cafe_jp.webp',
  '/images/blog_interview_dialogue_jp.webp',
  '/images/blog_ten_checklist_desk_jp.webp',
  '/images/blog_shop_compare_checklist_jp.webp',
  '/images/blog_anxiety_relief_lounge_jp.webp',
  '/images/blog_interview_check_jp.webp',
  '/images/blog_course_timer_jp.webp',
  '/images/blog_weekly_shift_jp.webp',
  '/images/blog_smooth_exit_jp.webp',
  '/images/col_seasonal_flowers_1792465893097.webp',
  '/images/blog_beginner_basics_jp.webp',
  '/images/blog_first_day_schedule_jp.webp',
  '/images/blog_beginner_worries_jp.webp',
  '/images/blog_interview_prep_items_jp.webp',
  '/images/blog_iseki_kakunin_jp.webp',
  '/images/blog_omise_erabi_5points_jp.webp',
  '/images/blog_iseki_timing_jp.webp',
  '/images/blog_omise_hatarakiyasusa_jp.webp',
  '/images/blog_mikaiken_taikendan_jp.webp',
  '/images/blog_first_shift_feelings_jp.webp',
  '/images/blog_iseki_taikendan_jp.webp',
  '/images/blog_work_private_balance_jp.webp',
  '/images/blog_workplace_staff_support_jp.webp',
  '/images/blog_workplace_no_factions_jp.webp',
  '/images/blog_workplace_shop_match_jp.webp',
  '/images/blog_commute_first_visit_access_jp.webp',
  '/images/blog_commute_station_walk_jp.webp',
  '/images/blog_commute_far_dekasegi_jp.webp',
  '/images/blog_job_overview_beginner_jp.webp',
  '/images/blog_job_shift_flow_jp.webp',
  '/images/blog_job_work_environment_jp.webp',
  '/images/blog_job_during_shift_support_jp.webp',
  '/images/blog_salary_system_explain_jp.webp',
  '/images/blog_salary_seven_questions_jp.webp',
  '/images/blog_salary_recruit_caution_jp.webp',
  '/images/blog_salary_no_regret_prep_jp.webp',
  '/images/blog_benefits_wardrobe_jp.webp',
  '/images/blog_benefits_amenities_card_jp.webp',
  '/images/blog_benefits_terms_card_jp.webp',
  '/images/blog_workstyle_flex_planner_jp.webp',
  '/images/blog_workstyle_short_time_card_jp.webp',
  '/images/blog_workstyle_double_life_card_jp.webp',
  '/images/blog_workstyle_shift_consult_card_jp.webp',
  '/images/blog_privacy_discreet_care_jp.webp',
  '/images/blog_privacy_family_guard_card_jp.webp',
  '/images/blog_privacy_sns_photo_card_jp.webp',
  '/images/blog_privacy_document_safe_card_jp.webp',
  '/images/col_night_sky_relax_1792465892144.webp',
  '/images/blog_safety_prevention_card_jp.webp',
  '/images/blog_safety_helpline_card_jp.webp',
  '/images/blog_shops_select_checklist_jp.webp',
  '/images/blog_shops_beyond_listing_card_jp.webp',
  '/images/blog_shops_fit_checklist_card_jp.webp',
  '/images/blog_shops_customer_flow_card_jp.webp',
  '/images/blog_support_beginner_care_card_jp.webp',
  '/images/blog_support_preconsult_card_jp.webp',
  '/images/blog_support_ongoing_help_card_jp.webp',
  '/images/blog_dorm_ekasegi_room_jp.webp',
  '/images/blog_dorm_housing_check_card_jp.webp',
  '/images/blog_dorm_packing_card_jp.webp',
  '/images/blog_dorm_distant_life_card_jp.webp',
  '/images/blog_interview_cafe_talk_jp.webp',
  '/images/blog_interview_questions_card_jp.webp',
  '/images/blog_interview_ten_qa_card_jp.webp',
  '/images/blog_interview_id_prep_card_jp.webp',
  '/images/blog_faq_summary_card_jp.webp',
  '/images/blog_faq_beginner_qa_card_jp.webp',
  '/images/blog_faq_anxiety_clear_card_jp.webp',
  '/images/blog_hospitality_first_talk_card_jp.webp',
  '/images/blog_hospitality_listen_card_jp.webp',
  '/images/blog_hospitality_care_basics_card_jp.webp',
  '/images/blog_hospitality_impression_card_jp.webp',
  '/images/blog_repeat_trust_card_jp.webp',
  '/images/blog_repeat_five_tips_card_jp.webp',
  '/images/blog_repeat_natural_style_card_jp.webp',
  '/images/blog_repeat_reflection_card_jp.webp',
  '/images/col_skincare_cosmetics_1792465892294.webp',
  '/images/blog_beauty_hair_card_jp.webp',
  '/images/blog_beauty_checklist_card_jp.webp',
  '/images/col_aroma_relax_1792474257103.webp',
  '/images/blog_prep_bag_list_card_jp.webp',
  '/images/blog_prep_day_flow_card_jp.webp',
  '/images/blog_prep_precheck_card_jp.webp',
  '/images/blog_prep_goals_card_jp.webp',
  '/images/blog_quit_before_card_jp.webp',
  '/images/blog_quit_howto_talk_card_jp.webp',
  '/images/blog_quit_final_pay_card_jp.webp',
  '/images/blog_quit_return_items_card_jp.webp',
  '/images/blog_quit_next_step_card_jp.webp',
];

export function getValidArticleEyeCatch(article?: BlogArticle | null): string {
  if (!article) {
    return '/images/shinodayama_hero_banner_1792225964954.webp';
  }

  // 1. Direct slug match in exclusive mapping
  if (article.slug && ARTICLE_EXCLUSIVE_IMAGES[article.slug]) {
    return ARTICLE_EXCLUSIVE_IMAGES[article.slug];
  }

  // 2. Direct article eyeCatch if verified authentic Japanese photo asset
  if (article.eyeCatch && ALL_JAPANESE_PHOTO_ASSETS.includes(article.eyeCatch)) {
    return article.eyeCatch;
  }

  // 3. Fallback based on deterministic hash across all Japanese photos
  const key = article.slug || article.id || article.title || '';
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % ALL_JAPANESE_PHOTO_ASSETS.length;
  return ALL_JAPANESE_PHOTO_ASSETS[index];
}

export function getArticleKeyPoints(article?: BlogArticle | null): string[] {
  if (!article) return [];
  if (Array.isArray(article.keyPoints) && article.keyPoints.length > 0) {
    return article.keyPoints.filter((pt) => typeof pt === 'string' && pt.trim().length > 0).slice(0, 3);
  }
  const derived: string[] = [];
  const seen = new Set<string>();
  const addPoint = (raw: string) => {
    const cleaned = String(raw || '')
      .replace(/\s+/g, ' ')
      .replace(/^([0-9０-９]+[\.\．\)\）\:]|[①-⑳・■◆●★📌✅])\s*/, '')
      .trim();
    if (!cleaned || cleaned.length < 8 || seen.has(cleaned)) return;
    seen.add(cleaned);
    derived.push(cleaned.length > 74 ? `${cleaned.slice(0, 72)}…` : cleaned);
  };
  if (Array.isArray(article.content)) {
    for (const block of article.content) {
      if (derived.length >= 3) break;
      if (block.type === 'h2' && block.text) {
        addPoint(block.text);
      }
    }
  }
  if (derived.length < 3 && article.summary) {
    for (const sentence of article.summary.split('。')) {
      if (derived.length >= 3) break;
      if (sentence.trim()) addPoint(`${sentence.trim()}。`);
    }
  }
  return derived.slice(0, 3);
}

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

let cachedFullArticles: BlogArticle[] | null = null;
const cachedSingleArticles = new Map<string, BlogArticle>();

export async function loadAllFullBlogArticles(): Promise<BlogArticle[]> {
  if (cachedFullArticles) return cachedFullArticles;
  const mod = await import('../data/blogArticles.json');
  cachedFullArticles = (mod.default || mod) as BlogArticle[];
  return cachedFullArticles;
}

export async function loadFullBlogArticle(slug: string): Promise<BlogArticle | undefined> {
  if (!slug) return undefined;
  if (cachedSingleArticles.has(slug)) {
    return cachedSingleArticles.get(slug);
  }
  if (cachedFullArticles) {
    return cachedFullArticles.find((a) => a.slug === slug);
  }
  try {
    const res = await fetch(`/articles/${encodeURIComponent(slug)}.json`);
    if (res.ok) {
      const article = (await res.json()) as BlogArticle;
      if (article && article.slug) {
        cachedSingleArticles.set(slug, article);
        return article;
      }
    }
  } catch {
    // fallback to lazy full bundle when individual JSON is unavailable
  }
  const fullList = await loadAllFullBlogArticles();
  return fullList.find((a) => a.slug === slug);
}
