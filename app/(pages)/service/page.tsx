import { EnterpriseHero } from "./components/enterprise-hero";
import { CoreServices } from "./components/core-services";
import { SecuritySection } from "./components/security-section";
import { EnterpriseCase } from "./components/enterprise-case";
import { ConsultForm } from "./components/consult-form";
import { PainPointsSection } from "./components/pain-points-section";
import { WhatWeCanDoSection } from "../about/components/what-we-can-do-section";

export default function ServicePage() {
	return (
		<main className="min-h-screen w-full overflow-x-hidden bg-background">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				<div className="space-y-20 py-10">
					<EnterpriseHero />
					<PainPointsSection />
					<CoreServices />
					<WhatWeCanDoSection />
					<SecuritySection />
					<EnterpriseCase />
					{/* <div id="consult-form"> */}
					<ConsultForm />
					{/* </div> */}
				</div>
			</div>
		</main>
	);
}
