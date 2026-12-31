# Unloop

A small offline-capable toolkit for everyday worry. Guided chat follows scripted prompts. Thought check suggests editable labels using English phrases. Saved plans are compared with TF-IDF and cosine similarity. Word overlap can miss paraphrases or match unrelated entries.

Open index.html to explore. For offline use and installation, serve over localhost or HTTPS. On GitHub Pages publish the extracted contents from main at the root. Keep assets beside index.html. Increase the cache version in sw.js after changing assets.

Chat stays in memory. Plans are saved only on request in unencrypted IndexedDB. My space shows scheduled reviews when opened. It sends no notifications. Use a separate origin for sensitive deployments. Other projects on the same GitHub Pages origin may share browser storage.

This is a reflection tool. It cannot assess safety or provide clinical care. Guidance draws on [NHS worry management](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/) and [WHO stress management](https://www.who.int/publications/i/item/9789240003927).
