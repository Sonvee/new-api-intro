<template>
  <main class="flex min-h-screen items-center justify-center gap-4">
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
  </main>
</template>
