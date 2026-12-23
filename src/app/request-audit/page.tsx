import type { Metadata } from "next";
import { RequestAudit } from "@/components/adaptive/request-audit";
export const metadata:Metadata={title:"Request an optimisation audit",description:"Tell ASND where work feels harder than it should. We will review the context and tell you whether an audit is a sensible next step."};
export default function RequestPage(){return <RequestAudit/>}
