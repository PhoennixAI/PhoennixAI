import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { CASE_STUDIES, getCaseStudyBySlug, type CaseStudyItem } from '@/data/caseStudies';
import CaseStudyDetailClient from '@/components/CaseStudyDetailClient';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

async function resolveStudy(slug: string): Promise<CaseStudyItem | undefined> {
  try {
    const row = await prisma.caseStudy.findUnique({ where: { slug } });
    if (row && row.isPublished && row.deletedAt === null) {
      let techStack: string[] = [];
      try {
        const parsed = JSON.parse(row.techStackJson);
        if (Array.isArray(parsed)) techStack = parsed;
      } catch {
        techStack = [];
      }
      return {
        slug: row.slug,
        metric: row.metricHighlight,
        client: row.clientName,
        infrastructureType: row.infrastructureType,
        headline: row.headline,
        date: row.dateLabel,
        summary: row.summary,
        techStack,
        bottleneck: row.bottleneck,
        architecture: row.architecture,
        financialImpact: row.financialImpact,
      };
    }
  } catch {
    // Fallback gracefully to static dataset when DB is unavailable
  }
  return getCaseStudyBySlug(slug);
}

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = await resolveStudy(slug);
  if (!study) {
    return { title: 'Case Study Not Found | PhoennixAI' };
  }
  return {
    title: `${study.metric} — ${study.client} | Solutions Hub | PhoennixAI`,
    description: study.summary,
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = await resolveStudy(slug);
  if (!study) {
    notFound();
  }

  return <CaseStudyDetailClient study={study} />;
}
