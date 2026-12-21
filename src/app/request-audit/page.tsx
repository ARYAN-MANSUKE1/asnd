import type { Metadata } from "next";
import { RequestAudit } from "@/components/adaptive/request-audit";
export const metadata:Metadata={title:"Request an audit",description:"Tell Asendai about a business process you would like to improve."};
export default function RequestPage(){return <RequestAudit/>}
