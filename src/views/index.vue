<template>
  <div class="space-y-12">
    <section class="max-w-3xl space-y-6 py-4 sm:py-10">
      <p class="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">欢迎</p>
      <h1 class="text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
        先从这里开始。<br class="hidden sm:block" />选择要查看的内容。
      </h1>
      <p class="max-w-2xl text-lg leading-8 text-slate-600">
        这是项目的引导页，可以从文档入口或 Hero 页面继续浏览。
      </p>
      <div class="flex flex-wrap gap-3">
        <RouterLink
          to="/docs"
          class="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          打开 Docs
        </RouterLink>
        <RouterLink
          to="/hero"
          class="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
        >
          打开 Hero
        </RouterLink>
      </div>
    </section>

    <section aria-labelledby="guide-topics" class="space-y-5">
      <div>
        <h2 id="guide-topics" class="text-xl font-semibold text-slate-950">页面入口</h2>
        <p class="mt-1 text-sm text-slate-600">选择一个页面继续。</p>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <RouterLink
          to="/docs"
          class="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
        >
          <p class="text-sm font-medium text-indigo-600">页面</p>
          <h3 class="mt-3 text-lg font-semibold text-slate-950">Docs</h3>
          <p class="mt-2 leading-7 text-slate-600">
            文档内容的简洁展示页。
          </p>
          <span class="mt-5 inline-flex text-sm font-medium text-slate-900 group-hover:text-indigo-700">
            前往 Docs <span aria-hidden="true" class="ml-2">→</span>
          </span>
        </RouterLink>

        <RouterLink
          to="/hero"
          class="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-sm"
        >
          <p class="text-sm font-medium text-indigo-600">页面</p>
          <h3 class="mt-3 text-lg font-semibold text-slate-950">Hero</h3>
          <p class="mt-2 leading-7 text-slate-600">
            主视觉内容的极简页面布局。
          </p>
          <span class="mt-5 inline-flex text-sm font-medium text-slate-900 group-hover:text-indigo-700">
            前往 Hero <span aria-hidden="true" class="ml-2">→</span>
          </span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
