const STORAGE_KEY = "campusMarketItemsV1";
const USER_KEY = "campusMarketCurrentUserV1";
const CATEGORIES = ["전공 서적", "전자기기", "생활용품", "문구", "의류", "기타"];

const seedItems = [
  {
    id: cryptoRandomId(),
    title: "데이터 분석 입문 전공책",
    category: "전공 서적",
    price: 15000,
    condition: "좋음",
    location: "중앙도서관 1층",
    description: "필기 조금 있지만 전체적으로 깨끗합니다. 이번 학기 수업 교재로 사용했습니다.",
    contact: "010-1234-5678",
    sellerName: "김민지",
    sellerId: "2024130001",
    image: "",
    status: "판매중",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
  },
  {
    id: cryptoRandomId(),
    title: "LG 그램 노트북 14인치",
    category: "전자기기",
    price: 350000,
    condition: "사용감 있음",
    location: "학생회관 앞",
    description: "문서 작업과 영상 시청용으로 사용했습니다. 충전기 포함이고 배터리는 보통입니다.",
    contact: "010-2222-3355",
    sellerName: "이준호",
    sellerId: "2023123456",
    image: "",
    status: "판매중",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
  },
  {
    id: cryptoRandomId(),
    title: "공학용 계산기",
    category: "문구",
    price: 18000,
    condition: "좋음",
    location: "공학관 로비",
    description: "시험 준비용으로 잠깐 사용했습니다. 정상 작동합니다.",
    contact: "010-4444-1212",
    sellerName: "박서연",
    sellerId: "2022111111",
    image: "",
    status: "판매중",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  },
  {
    id: cryptoRandomId(),
    title: "책상 스탠드 조명",
    category: "생활용품",
    price: 9000,
    condition: "거의 새것",
    location: "기숙사 정문",
    description: "밝기 조절 가능합니다. 이사 때문에 판매합니다.",
    contact: "010-5555-0909",
    sellerName: "최유나",
    sellerId: "2024543210",
    image: "",
    status: "예약중",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 34).toISOString()
  },
  {
    id: cryptoRandomId(),
    title: "겨울 코트",
    category: "의류",
    price: 32000,
    condition: "좋음",
    location: "정문 카페 앞",
    description: "사이즈 M, 드라이클리닝 완료했습니다. 두껍고 따뜻합니다.",
    contact: "010-8888-7777",
    sellerName: "한지우",
    sellerId: "2024000777",
    image: "",
    status: "판매중",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString()
  }
];

let items = loadItems();
let currentUser = loadUser();
let uploadedImageData = "";
let activeItemId = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const itemsGrid = $("#itemsGrid");
const resultCount = $("#resultCount");
const emptyState = $("#emptyState");
const searchInput = $("#searchInput");
const categoryFilter = $("#categoryFilter");
const sortSelect = $("#sortSelect");
const resetBtn = $("#resetBtn");
const categoryInput = $("#categoryInput");
const authModal = $("#authModal");
const itemModal = $("#itemModal");
const itemModalContent = $("#itemModalContent");
const authForm = $("#authForm");
const postForm = $("#postForm");
const authBox = $("#authBox");
const imageFileInput = $("#imageFileInput");
const imageUrlInput = $("#imageUrlInput");
const previewRow = $("#previewRow");
const imagePreview = $("#imagePreview");
const toast = $("#toast");

init();

function init() {
  hydrateCategories();
  bindEvents();
  renderAuth();
  renderItems();
  renderMyPage();
  updateTodayCount();
}

function hydrateCategories() {
  CATEGORIES.forEach((category) => {
    const filterOption = document.createElement("option");
    filterOption.value = category;
    filterOption.textContent = category;
    categoryFilter.appendChild(filterOption);

    const inputOption = document.createElement("option");
    inputOption.value = category;
    inputOption.textContent = category;
    categoryInput.appendChild(inputOption);
  });
}

function bindEvents() {
  $("#openAuthBtn")?.addEventListener("click", openAuthModal);
  $("#mypageLoginBtn")?.addEventListener("click", openAuthModal);
  $("#mobileMenuBtn").addEventListener("click", () => $("#mobileNav").classList.toggle("show"));

  [searchInput, categoryFilter, sortSelect].forEach((element) => {
    element.addEventListener("input", renderItems);
  });

  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "all";
    sortSelect.value = "newest";
    renderItems();
  });

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = {
      studentId: $("#studentIdInput").value.trim(),
      name: $("#nameInput").value.trim(),
      phone: $("#phoneInput").value.trim()
    };

    if (!user.studentId || !user.name || !user.phone) {
      showToast("필수 정보를 모두 입력해 주세요.");
      return;
    }

    currentUser = user;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    renderAuth();
    renderMyPage();
    authModal.close();
    document.body.classList.remove("modal-open");
    showToast(`${user.name}님, 로그인되었습니다.`);
  });

  authModal.addEventListener("close", () => document.body.classList.remove("modal-open"));
  itemModal.addEventListener("close", () => document.body.classList.remove("modal-open"));
  $("#closeItemModal").addEventListener("click", () => itemModal.close());

  postForm.addEventListener("submit", handlePostSubmit);
  imageFileInput.addEventListener("change", handleImageFile);
  imageUrlInput.addEventListener("input", handleImageUrl);
  $("#clearImageBtn").addEventListener("click", clearImagePreview);

  document.addEventListener("click", (event) => {
    const target = event.target;
    const detailButton = target.closest("[data-detail]");
    const requestButton = target.closest("[data-request]");
    const deleteButton = target.closest("[data-delete]");
    const updateButton = target.closest("[data-update]");

    if (detailButton) openItemDetail(detailButton.dataset.detail);
    if (requestButton) requestPurchase(requestButton.dataset.request);
    if (deleteButton) deleteMyItem(deleteButton.dataset.delete);
    if (updateButton) updateMyItem(updateButton.dataset.update);
  });
}

function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedItems));
    return [...seedItems];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [...seedItems];
  }
}

function loadUser() {
  const saved = localStorage.getItem(USER_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function renderAuth() {
  authBox.innerHTML = "";

  if (!currentUser) {
    const button = document.createElement("button");
    button.className = "primary-btn small";
    button.type = "button";
    button.textContent = "로그인";
    button.addEventListener("click", openAuthModal);
    authBox.appendChild(button);
    return;
  }

  const chip = document.createElement("div");
  chip.className = "user-chip";
  chip.innerHTML = `<strong>${escapeHtml(currentUser.name)}</strong><span>${escapeHtml(currentUser.studentId)}</span>`;

  const logout = document.createElement("button");
  logout.className = "ghost-btn small";
  logout.type = "button";
  logout.textContent = "로그아웃";
  logout.addEventListener("click", () => {
    currentUser = null;
    localStorage.removeItem(USER_KEY);
    renderAuth();
    renderMyPage();
    showToast("로그아웃되었습니다.");
  });

  authBox.append(chip, logout);
}

function renderItems() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sort = sortSelect.value;

  let filtered = items.filter((item) => {
    const haystack = `${item.title} ${item.description} ${item.location} ${item.category}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesCategory = category === "all" || item.category === category;
    return matchesQuery && matchesCategory;
  });

  if (sort === "priceLow") filtered = filtered.sort((a, b) => a.price - b.price);
  if (sort === "priceHigh") filtered = filtered.sort((a, b) => b.price - a.price);
  if (sort === "newest") filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  resultCount.textContent = filtered.length;
  emptyState.hidden = filtered.length !== 0;

  itemsGrid.innerHTML = filtered.map(renderItemCard).join("");
}

function renderItemCard(item) {
  const soldClass = item.status === "판매완료" ? " sold" : "";
  return `
    <article class="item-card">
      <div class="item-image">${renderImage(item)}</div>
      <div class="item-body">
        <div class="item-topline">
          <span class="badge">${escapeHtml(item.category)}</span>
          <span class="badge status-badge${soldClass}">${escapeHtml(item.status)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${truncate(escapeHtml(item.description), 56)}</p>
        <div class="price">${formatPrice(item.price)}</div>
        <div class="item-meta">
          <span>📍 ${escapeHtml(item.location)}</span>
          <span>👤 ${escapeHtml(item.sellerName)}</span>
          <span>🕒 ${formatDate(item.createdAt)}</span>
        </div>
        <div class="item-actions">
          <button class="ghost-btn small" type="button" data-detail="${item.id}">상세 보기</button>
          <button class="primary-btn small" type="button" data-request="${item.id}" ${item.status === "판매완료" ? "disabled" : ""}>구매 요청</button>
        </div>
      </div>
    </article>
  `;
}

function renderImage(item) {
  if (item.image) {
    return `<img src="${escapeAttribute(item.image)}" alt="${escapeAttribute(item.title)} 이미지" onerror="this.replaceWith(document.createTextNode('${getCategoryEmoji(item.category)}'))" />`;
  }
  return `<span aria-hidden="true">${getCategoryEmoji(item.category)}</span>`;
}

function openAuthModal() {
  if (currentUser) {
    $("#studentIdInput").value = currentUser.studentId;
    $("#nameInput").value = currentUser.name;
    $("#phoneInput").value = currentUser.phone;
  }
  authModal.showModal();
  document.body.classList.add("modal-open");
}

function handlePostSubmit(event) {
  event.preventDefault();

  if (!currentUser) {
    showToast("물품 등록을 위해 먼저 로그인해 주세요.");
    openAuthModal();
    return;
  }

  const imageUrl = imageUrlInput.value.trim();
  const item = {
    id: cryptoRandomId(),
    title: $("#titleInput").value.trim(),
    category: $("#categoryInput").value,
    price: Number($("#priceInput").value),
    condition: $("#conditionInput").value,
    location: $("#locationInput").value.trim(),
    description: $("#descriptionInput").value.trim(),
    contact: $("#contactInput").value.trim(),
    sellerName: currentUser.name,
    sellerId: currentUser.studentId,
    image: uploadedImageData || imageUrl,
    status: "판매중",
    createdAt: new Date().toISOString()
  };

  if (!item.title || !item.price || !item.location || !item.description || !item.contact) {
    showToast("필수 정보를 모두 입력해 주세요.");
    return;
  }

  items = [item, ...items];
  saveItems();
  postForm.reset();
  clearImagePreview();
  renderItems();
  renderMyPage();
  updateTodayCount();
  showToast("물품이 성공적으로 등록되었습니다.");
  location.hash = "#market";
}

function handleImageFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 1024 * 1024 * 2) {
    showToast("이미지 파일은 2MB 이하만 등록할 수 있습니다.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    uploadedImageData = reader.result;
    imageUrlInput.value = "";
    updateImagePreview(uploadedImageData);
  };
  reader.readAsDataURL(file);
}

function handleImageUrl(event) {
  const url = event.target.value.trim();
  if (!url) {
    if (!uploadedImageData) clearImagePreview();
    return;
  }
  uploadedImageData = "";
  imageFileInput.value = "";
  updateImagePreview(url);
}

function updateImagePreview(src) {
  imagePreview.src = src;
  previewRow.hidden = false;
}

function clearImagePreview() {
  uploadedImageData = "";
  imagePreview.removeAttribute("src");
  previewRow.hidden = true;
  imageFileInput.value = "";
  imageUrlInput.value = "";
}

function openItemDetail(id) {
  activeItemId = id;
  const item = items.find((entry) => entry.id === id);
  if (!item) return;

  itemModalContent.innerHTML = `
    <div class="modal-item-layout">
      <div class="modal-image">${renderImage(item)}</div>
      <div>
        <span class="badge">${escapeHtml(item.category)}</span>
        <h2 id="itemModalTitle">${escapeHtml(item.title)}</h2>
        <p>${escapeHtml(item.description)}</p>
        <div class="detail-list">
          <div><span>가격</span><strong>${formatPrice(item.price)}</strong></div>
          <div><span>상품 상태</span><strong>${escapeHtml(item.condition)}</strong></div>
          <div><span>거래 장소</span><strong>${escapeHtml(item.location)}</strong></div>
          <div><span>판매자</span><strong>${escapeHtml(item.sellerName)} · ${escapeHtml(item.sellerId)}</strong></div>
          <div><span>등록일</span><strong>${formatDate(item.createdAt)}</strong></div>
          <div><span>거래 상태</span><strong>${escapeHtml(item.status)}</strong></div>
        </div>
        <div id="contactPanel" class="contact-panel" hidden></div>
        <div class="item-actions">
          <button class="primary-btn" type="button" data-request="${item.id}">구매 요청 및 연락처 보기</button>
          <button class="ghost-btn" type="button" onclick="document.querySelector('#itemModal').close()">닫기</button>
        </div>
      </div>
    </div>
  `;

  itemModal.showModal();
  document.body.classList.add("modal-open");
}

function requestPurchase(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item) return;

  if (!currentUser) {
    showToast("구매 요청을 위해 먼저 로그인해 주세요.");
    openAuthModal();
    return;
  }

  if (item.sellerId === currentUser.studentId) {
    showToast("본인이 등록한 물품에는 구매 요청을 보낼 수 없습니다.");
    return;
  }

  const panel = $("#contactPanel");
  if (panel) {
    panel.hidden = false;
    panel.innerHTML = `판매자 연락처: ${escapeHtml(item.contact)}<br />판매자에게 "${escapeHtml(item.title)} 구매 희망"이라고 문의해 보세요.`;
  }

  showToast("구매 요청이 생성되었습니다. 판매자 연락처를 확인해 주세요.");
  if (!itemModal.open) openItemDetail(id);
}

function renderMyPage() {
  const loginRequired = $("#mypageLoginRequired");
  const myItemsArea = $("#myItemsArea");
  const myItemsList = $("#myItemsList");
  const myItemCount = $("#myItemCount");

  if (!currentUser) {
    loginRequired.hidden = false;
    myItemsArea.hidden = true;
    return;
  }

  const myItems = items.filter((item) => item.sellerId === currentUser.studentId);
  loginRequired.hidden = true;
  myItemsArea.hidden = false;
  myItemCount.textContent = `${myItems.length}개`;

  if (myItems.length === 0) {
    myItemsList.innerHTML = `<div class="empty-state"><strong>아직 등록한 물품이 없습니다.</strong><p>위 등록 폼에서 판매할 물품을 등록해 보세요.</p></div>`;
    return;
  }

  myItemsList.innerHTML = myItems.map((item) => `
    <div class="my-item">
      <div>
        <strong>${escapeHtml(item.title)}</strong>
        <small>${escapeHtml(item.category)} · ${escapeHtml(item.location)}</small>
      </div>
      <label class="field">
        <span>가격</span>
        <input type="number" min="0" step="1000" value="${item.price}" data-price-input="${item.id}" />
      </label>
      <label class="field">
        <span>상태</span>
        <select data-status-input="${item.id}">
          ${["판매중", "예약중", "판매완료"].map((status) => `<option value="${status}" ${item.status === status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
      </label>
      <div class="item-actions">
        <button class="primary-btn small" type="button" data-update="${item.id}">수정</button>
        <button class="danger-btn small" type="button" data-delete="${item.id}">삭제</button>
      </div>
    </div>
  `).join("");
}

function updateMyItem(id) {
  const priceInput = document.querySelector(`[data-price-input="${id}"]`);
  const statusInput = document.querySelector(`[data-status-input="${id}"]`);
  const item = items.find((entry) => entry.id === id);
  if (!item || !priceInput || !statusInput) return;

  item.price = Number(priceInput.value);
  item.status = statusInput.value;
  saveItems();
  renderItems();
  renderMyPage();
  showToast("판매 정보가 수정되었습니다.");
}

function deleteMyItem(id) {
  if (!confirm("정말 이 물품을 삭제하시겠습니까?")) return;
  items = items.filter((item) => item.id !== id);
  saveItems();
  renderItems();
  renderMyPage();
  updateTodayCount();
  showToast("물품이 삭제되었습니다.");
}

function updateTodayCount() {
  const today = new Date().toDateString();
  const count = items.filter((item) => new Date(item.createdAt).toDateString() === today).length;
  $("#todayCount").textContent = `${count}개`;
}

function formatPrice(value) {
  return `${Number(value).toLocaleString("ko-KR")}원`;
}

function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

function getCategoryEmoji(category) {
  const emojiMap = {
    "전공 서적": "📚",
    "전자기기": "💻",
    "생활용품": "💡",
    "문구": "✏️",
    "의류": "🧥",
    "기타": "🛍️"
  };
  return emojiMap[category] || "🛍️";
}

function cryptoRandomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `item-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
