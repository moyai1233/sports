async function loadSharedSiteMenu() {
  const container = document.querySelector("[data-site-menu]");
  const menuUrl = new URL("../../menu.php", document.currentScript.src);

  try {
    const response = await fetch(menuUrl);
    if (!response.ok) return;

    const template = document.createElement("template");
    template.innerHTML = await response.text();
    const nav = template.content.querySelector(".site-nav");
    if (!nav) return;

    // 메뉴 링크는 현재 HTML의 위치가 아니라 menu.php의 위치를 기준으로 연결합니다.
    for (const link of nav.querySelectorAll("a[href]")) {
      const target = new URL(link.getAttribute("href"), menuUrl);
      link.href = target.href;
      if (target.pathname === window.location.pathname) {
        link.setAttribute("aria-current", "page");
      }
    }
    container.replaceChildren(nav);
  } catch (error) {
    // 메뉴 요청에 실패하면 기존 홈 링크를 그대로 표시합니다.
    console.error("공통 메뉴를 불러오지 못했습니다.", error);
  }
}

loadSharedSiteMenu();
