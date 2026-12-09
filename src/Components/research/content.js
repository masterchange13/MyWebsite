export const lessons = [
  { id: 'question', title: ['把兴趣变成研究问题', 'Turn an interest into a research question'],
    summary: ['把研究对象、已有不足和可观察的结果写清楚。先限定一个可在现有时间与资源内回答的问题，再与导师讨论价值和可行性。', 'Specify the subject, the gap and an observable outcome. Narrow the question to fit your time and resources, then discuss value and feasibility with your supervisor.'],
    steps: [['写出“研究什么、为什么重要、怎样判断回答了问题”。', 'Write what you study, why it matters and how you will evaluate an answer.'], ['列出已有证据和仍缺少的证据，区分事实与猜测。', 'List existing and missing evidence; distinguish facts from assumptions.'], ['把问题拆成一个本周可完成的验证任务。', 'Define one validation task you can complete this week.']],
    task: ['产出：一句研究问题和一个可检验的目标。', 'Deliverable: one research question and a testable objective.'] },
  { id: 'literature', title: ['文献检索与整理', 'Search and organize literature'],
    summary: ['用核心概念及其同义词构造检索式，记录检索平台、时间和筛选条件。结合综述、代表性论文与引文追踪，避免仅凭标题或引用次数判断质量。', 'Search with core concepts and synonyms. Record the source, date and screening criteria. Combine reviews, representative papers and citation tracing rather than judging by titles or citation counts alone.'],
    steps: [['列出中英文关键词，并尝试不同组合。', 'List keywords and synonyms in both languages and test combinations.'], ['记录纳入与排除标准，保存 DOI、来源和版本。', 'Record inclusion criteria, DOI, source and version.'], ['按主题、方法和结论整理，而不只堆积 PDF。', 'Organize by topic, method and findings rather than collecting PDFs alone.']],
    task: ['产出：检索记录和一份按主题整理的文献清单。', 'Deliverable: a search log and a literature list organized by topic.'] },
  { id: 'reading', title: ['批判性阅读论文', 'Read papers critically'],
    summary: ['先理解论文试图解决的问题，再检查方法和证据是否支撑结论。阅读图表、评价指标和局限，把作者的结论与你自己的判断分开记录。', 'Understand the question first, then check whether the methods and evidence support the claims. Examine figures, metrics and limitations; separate the authors’ claims from your own assessment.'],
    steps: [['概括研究问题、方法、主要结果和适用范围。', 'Summarize the question, method, results and scope.'], ['检查比较对象、样本或数据来源，以及结论的限制。', 'Inspect comparisons, samples or data sources, and limits to the conclusions.'], ['写下一项可以验证、复现或继续追问的内容。', 'Identify one result to verify, reproduce or investigate further.']],
    task: ['产出：一份结构化阅读笔记，明确证据和疑问。', 'Deliverable: structured notes separating evidence and open questions.'] },
  { id: 'design', title: ['研究设计与评价', 'Design and evaluate research'],
    summary: ['先定义假设和评价方式，再选择实验、调查、理论分析或其他适合学科的方法。记录对照、变量和可能的偏差，避免看到结果后再改变评价标准。', 'Define hypotheses and evaluation criteria before selecting experiments, surveys, theory or discipline-appropriate methods. Record controls, variables and potential bias; avoid changing criteria only after seeing results.'],
    steps: [['写出假设、比较对象和成功或失败的判据。', 'Specify the hypothesis, comparison and criteria for success or failure.'], ['说明数据如何获得、如何划分，以及可能的混杂因素。', 'Explain data collection, partitioning and potential confounders.'], ['与导师核对样本、伦理审批和学科规范要求。', 'Review sampling, ethics approval and disciplinary requirements with your supervisor.']],
    task: ['产出：包含评价指标与风险的研究计划。', 'Deliverable: a plan with evaluation criteria and risks.'] },
  { id: 'reproducibility', title: ['实验记录与可复现性', 'Record work for reproducibility'],
    summary: ['让未来的自己能重建当时的过程。记录数据版本、环境、参数、操作步骤和原始结果；失败和偏离计划的情况也需要保留。', 'Enable your future self to reconstruct the work. Record data versions, environment, parameters, procedures and raw results, including failures and departures from the plan.'],
    steps: [['记录代码版本、依赖环境和数据来源。', 'Record code versions, dependencies and data provenance.'], ['保留原始结果，说明清洗、排除和修改的理由。', 'Keep raw results and explain cleaning, exclusions and changes.'], ['用相同流程再次运行，标注仍无法复现的部分。', 'Repeat the procedure and identify anything not yet reproducible.']],
    task: ['产出：一条别人能够按步骤检查的实验记录。', 'Deliverable: an experiment record another person can inspect step by step.'] },
  { id: 'writing', title: ['学术写作与组会表达', 'Write and communicate research'],
    summary: ['围绕问题、证据和贡献组织表达。准确引用来源，区分已有工作与自己的结果；如实呈现局限，并根据目标期刊、学校或团队的要求完善格式。', 'Organize communication around questions, evidence and contribution. Cite accurately, distinguish prior work from your results, report limitations and follow the requirements of your institution, team or target venue.'],
    steps: [['先用提纲梳理论证链，再逐段写作。', 'Outline the chain of reasoning before drafting.'], ['核对引用与原文，避免把未读内容写成已验证结论。', 'Check citations against originals; do not present unread claims as verified.'], ['组会汇报说明本周进展、问题与下一步需要的支持。', 'In meetings, explain progress, problems and the support needed next.']],
    task: ['产出：一页组会提纲或一个带引用的写作段落。', 'Deliverable: a meeting outline or a paragraph with checked citations.'] },
]
export const recordKinds = [{ id: 'paper', label: '论文阅读' }, { id: 'plan', label: '研究计划' }, { id: 'experiment', label: '实验记录' }]
export const researchFields = {
  paper: [['authors', '论文作者'], ['year', '发表年份'], ['source', '期刊或会议'], ['url', '论文链接'], ['question', '研究问题'], ['method', '研究方法'], ['findings', '主要发现'], ['limitations', '局限与疑问'], ['next_steps', '对我的研究有何启发']],
  plan: [['objective', '研究目标'], ['deliverable', '预期产出'], ['steps', '任务拆解与里程碑'], ['risks', '风险与应对'], ['review', '阶段复盘']],
  experiment: [['hypothesis', '实验假设'], ['environment', '数据、环境与版本'], ['procedure', '操作步骤与参数'], ['metrics', '评价指标与对照'], ['results', '原始结果与观察'], ['conclusion', '结论与下一步']],
}
export const resources = [
  { label: 'Zotero 文献管理指南', url: 'https://www.zotero.org/support/quick_start_guide' },
  { label: 'arXiv 投稿与材料准备', url: 'https://info.arxiv.org/help/submit/index.html' },
]
