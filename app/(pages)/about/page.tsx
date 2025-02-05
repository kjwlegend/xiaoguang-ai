import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import dynamic from "next/dynamic";

import { FeatureSection } from "./components/feature-section";
import { FaqSection } from "./components/faq";
import { WhatWeCanDoSection } from "./components/what-we-can-do-section";
import { WhyChooseUsSection } from "./components/why-choose-us-section";
import { DifferentFromOthersSection } from "./components/difference";
import { PromotionSection } from "./components/promotion-section";
import { ConversionSection } from "./components/conversion-section";
import LoadingSkeleton from "./loading";
import { UsageStats } from "./components/usage-stats";

// 动态导入合并后的浮动按钮组件
const FloatingButtons = dynamic(() => import("./components/floating-buttons"), {
	ssr: false,
});

export default function AboutPage() {
	return (
		<main className="min-h-screen w-full bg-background">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<Suspense fallback={<LoadingSkeleton />}>
					<div className="space-y-20 py-10">
						<FeatureSection />
						<div id="what-we-can-do">
							<WhatWeCanDoSection />
						</div>
						<DifferentFromOthersSection />
						<WhyChooseUsSection />
						<PromotionSection />
						<UsageStats />
						<ConversionSection />
						<Separator className="my-10" />
						<FaqSection />
					</div>
				</Suspense>
			</div>
			<FloatingButtons />
		</main>
	);
}
