(function () {
  const data = Array.isArray(window.SHELF_DATA) ? window.SHELF_DATA : [];
  const page = document.body.dataset.page;

  function totalBookCount() {
    return data.reduce(function (sum, shelf) {
      return sum + shelf.books.length;
    }, 0);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function buildBookCards(books) {
    return books
      .map(function (book, index) {
        const detailHref = book.shelfSlug && book.slug
          ? "./book.html?shelf=" + book.shelfSlug + "&book=" + book.slug
          : "#";
        return (
          '<article class="book-card">' +
          '<div class="book-cover ' + book.coverTone + '">' +
          '<span class="cover-mark">QIAOZUI PICK</span>' +
          "<strong>" + book.title + "</strong>" +
          "<em>" + book.coverLine + "</em>" +
          "</div>" +
          '<div class="book-content">' +
          '<p>0' + (index + 1) + "</p>" +
          "<h3>《" + book.title + "》</h3>" +
          '<span class="book-author">' + book.author + "</span>" +
          '<span class="book-blurb">' + book.blurb + "</span>" +
          '<a class="book-link" href="' + detailHref + '">查看这本书</a>' +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function flattenBooks() {
    return data.flatMap(function (shelf) {
      return shelf.books.map(function (book) {
        return Object.assign({}, book, {
          shelfSlug: shelf.slug,
          shelfName: shelf.name,
          shelfTitle: shelf.title,
          shelfTip: shelf.tip
        });
      });
    });
  }

  function buildRecommendationCards(books) {
    return books
      .map(function (book, index) {
        return (
          '<a class="recommend-book-card" href="./book.html?shelf=' + book.shelfSlug + "&book=" + book.slug + '">' +
          '<div class="recommend-book-cover ' + book.coverTone + '">' +
          "<strong>" + book.title + "</strong>" +
          "<em>" + book.coverLine + "</em>" +
          "</div>" +
          '<div class="recommend-book-copy">' +
          '<p>TOP ' + (index + 1) + "</p>" +
          "<h4>《" + book.title + "》</h4>" +
          '<span class="recommend-book-author">' + book.author + "</span>" +
          '<span class="recommend-book-text">' + book.intro + "</span>" +
          "</div>" +
          "</a>"
        );
      })
      .join("");
  }

  function moodLabel(value) {
    return {
      warm: "轻松治愈",
      intense: "刺激上头",
      deep: "有收获有思考",
      hotblooded: "热血成长"
    }[value] || "当前状态";
  }

  function paceLabel(value) {
    return {
      light: "容易进入状态",
      balanced: "有剧情也有内容",
      dense: "想读得更扎实一点"
    }[value] || "现在的阅读节奏";
  }

  function buildGuideSpeech(mood, genre, pace, picked, books) {
    const genreText = genre === "any" ? "我先按你的整体状态来挑" : "你又点了“" + genre + "”这个偏好";
    const firstBook = books[0] ? "先翻《" + books[0].title + "》" : "先从这组书开始";
    return "翘嘴：" +
      " 你现在更像是想读一点“" + moodLabel(mood) + "”的内容，" +
      genreText + "，再加上你希望它“" + paceLabel(pace) + "”。" +
      " 所以我先把你带到“" + picked.name + "”这架书前，" +
      firstBook + "，通常会比较容易一下子读进去。";
  }

  function initDirectEntries() {
    const container = document.getElementById("entry-links");
    if (!container) {
      return;
    }

    container.innerHTML = data
      .map(function (shelf) {
        return (
          '<a class="entry-link" href="./shelf.html?shelf=' + shelf.slug + '">' +
          "<strong>" + shelf.name + "</strong>" +
          "<span>" + shelf.title + "</span>" +
          "</a>"
        );
      })
      .join("");
  }

  function buildShelfCards() {
    const container = document.getElementById("shelf-grid");
    if (!container) {
      return;
    }

    container.innerHTML = data
      .map(function (shelf) {
        return (
          '<article class="shelf-card ' + shelf.className + '">' +
          "<div>" +
          '<p class="shelf-type">' + shelf.name + "</p>" +
          "<h3>" + shelf.title + "</h3>" +
          '<p class="shelf-description">' + shelf.description + "</p>" +
          '<div class="shelf-mini-list">' +
          shelf.books.map(function (book) {
            return '<span>《' + book.title + "》</span>";
          }).join("") +
          "</div>" +
          "</div>" +
          "<ul>" +
          shelf.books.map(function (book) {
            return "<li>《" + book.title + "》</li>";
          }).join("") +
          "</ul>" +
          '<div class="shelf-actions">' +
          '<a class="shelf-link primary-link" href="./shelf.html?shelf=' + shelf.slug + '">进入这个板块</a>' +
          '<a class="shelf-link" href="#match">先让翘嘴配书</a>' +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function buildSearchIndex() {
    return data.flatMap(function (shelf) {
      return shelf.books.map(function (book) {
        return {
          book: book.title,
          slug: book.slug,
          author: book.author,
          blurb: book.blurb,
          coverTone: book.coverTone,
          coverLine: book.coverLine,
          shelfName: shelf.name,
          shelfSlug: shelf.slug,
          title: shelf.title
        };
      });
    });
  }

  function initSearch() {
    const input = document.getElementById("book-search-input");
    const list = document.getElementById("search-results");
    const count = document.getElementById("search-count");
    const empty = document.getElementById("search-empty");
    const reset = document.getElementById("search-reset");
    if (!input || !list || !count || !empty || !reset) {
      return;
    }

    const index = buildSearchIndex();

    function render(items) {
      count.textContent = "当前找到 " + items.length + " 本相关图书";
      empty.classList.toggle("hidden", items.length !== 0);
      list.innerHTML = items
        .map(function (item) {
          return (
            '<a class="result-card" href="./shelf.html?shelf=' + item.shelfSlug + '">' +
            '<div class="result-cover ' + item.coverTone + '">' +
            "<strong>" + item.book + "</strong>" +
            "<em>" + item.coverLine + "</em>" +
            "</div>" +
            '<div class="result-body">' +
            "<p>" + item.shelfName + "</p>" +
            "<h3>《" + item.book + "》</h3>" +
            '<span class="result-author">' + item.author + "</span>" +
            '<span class="result-text">' + item.blurb + "</span>" +
            '<span class="result-link">点击进入对应书架</span>' +
            "</div>" +
            "</a>"
          );
        })
        .join("");
    }

    render(index);

    input.addEventListener("input", function () {
      const keyword = input.value.trim().toLowerCase();
      if (!keyword) {
        render(index);
        return;
      }

      const result = index.filter(function (item) {
        return (
          item.book.toLowerCase().includes(keyword) ||
          item.author.toLowerCase().includes(keyword) ||
          item.blurb.toLowerCase().includes(keyword) ||
          item.shelfName.toLowerCase().includes(keyword) ||
          item.title.toLowerCase().includes(keyword)
        );
      });

      render(result);
    });

    reset.addEventListener("click", function () {
      input.value = "";
      render(index);
      input.focus();
    });
  }

  function scoreShelf(shelf, mood, genre, pace) {
    let score = 0;

    if (genre !== "any" && shelf.name === genre) {
      score += 4;
    }

    if (mood === "warm" && ["青春文学", "成长励志", "漫画轻阅读"].includes(shelf.name)) {
      score += 3;
    }
    if (mood === "intense" && ["悬疑推理", "科幻幻想"].includes(shelf.name)) {
      score += 3;
    }
    if (mood === "deep" && ["历史人文", "商业认知", "经典名著"].includes(shelf.name)) {
      score += 3;
    }
    if (mood === "hotblooded" && ["青春文学", "漫画轻阅读", "科幻幻想"].includes(shelf.name)) {
      score += 3;
    }

    if (pace === "light" && ["青春文学", "漫画轻阅读", "悬疑推理"].includes(shelf.name)) {
      score += 2;
    }
    if (pace === "balanced" && ["科幻幻想", "成长励志", "经典名著"].includes(shelf.name)) {
      score += 2;
    }
    if (pace === "dense" && ["历史人文", "商业认知", "经典名著"].includes(shelf.name)) {
      score += 2;
    }

    return score;
  }

  function scoreBook(book, shelf, mood, pace) {
    let score = 0;
    const text = (book.title + " " + book.blurb + " " + book.intro + " " + book.coverLine).toLowerCase();

    if (mood === "warm" && /夏|成长|陪伴|治愈|旧时光|自由|伙伴/.test(text)) {
      score += 3;
    }
    if (mood === "intense" && /危机|反转|秘密|真相|命运|帝国|冲突/.test(text)) {
      score += 3;
    }
    if (mood === "deep" && /结构|文明|制度|判断|理想|现实|人生/.test(text)) {
      score += 3;
    }
    if (mood === "hotblooded" && /热血|冲刺|梦想|逆风|生长|比赛|竞技/.test(text)) {
      score += 3;
    }

    if (pace === "light" && /校园|群像|入口|轻松|容易/.test(text)) {
      score += 2;
    }
    if (pace === "balanced" && /故事|人物|世界观|成长|陪伴/.test(text)) {
      score += 2;
    }
    if (pace === "dense" && /制度|文明|模型|结构|宏观|框架/.test(text)) {
      score += 2;
    }

    if (["青春文学", "悬疑推理", "漫画轻阅读"].includes(shelf.name)) {
      score += 1;
    }

    return score;
  }

  function initMatcher() {
    const form = document.getElementById("match-form");
    const output = document.getElementById("match-output");
    if (!form || !output) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const formData = new FormData(form);
      const mood = formData.get("mood");
      const genre = formData.get("genre");
      const pace = formData.get("pace");

      const ranked = data
        .map(function (shelf) {
          return {
            shelf: shelf,
            score: scoreShelf(shelf, mood, genre, pace)
          };
        })
        .sort(function (a, b) {
          return b.score - a.score;
        });

      const picked = ranked[0].shelf;
      const backups = ranked.slice(1, 3).map(function (item) {
        return item.shelf.name;
      });
      const recommendedBooks = picked.books
        .map(function (book) {
          return Object.assign({}, book, {
            shelfSlug: picked.slug,
            shelfName: picked.name,
            score: scoreBook(book, picked, mood, pace)
          });
        })
        .sort(function (a, b) {
          return b.score - a.score;
        })
        .slice(0, 3);
      const guideSpeech = buildGuideSpeech(mood, genre, pace, picked, recommendedBooks);

      output.innerHTML =
        '<p class="match-output-label">翘嘴的推荐结果</p>' +
        "<h3>这次先从 3 本更贴合你状态的书开始。</h3>" +
        '<div class="guide-speech">' + escapeHtml(guideSpeech) + "</div>" +
        "<p>主推荐书架是“" + picked.name + "”。" + picked.tip + "</p>" +
        '<div class="recommend-list">' + buildRecommendationCards(recommendedBooks) + "</div>" +
        '<p class="recommend-note">备选方向：' + backups.join("、") + "。如果你想继续延伸，翘嘴建议下一站去这两个板块看看。</p>" +
        '<div class="recommend-actions">' +
        '<a class="btn secondary inline-btn" href="./shelf.html?shelf=' + picked.slug + '">查看这个板块详情</a>' +
        '<a class="btn ghost inline-btn" href="#shelves">回首页继续逛书架</a>' +
        "</div>";
    });
  }

  function initShelfDetail() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("shelf");
    const shelf = data.find(function (item) {
      return item.slug === slug;
    }) || data[0];

    const title = document.getElementById("detail-title");
    const description = document.getElementById("detail-description");
    const audience = document.getElementById("detail-audience");
    const vibe = document.getElementById("detail-vibe");
    const entry = document.getElementById("detail-entry");
    const tip = document.getElementById("detail-tip");
    const books = document.getElementById("detail-books");

    if (!title || !description || !audience || !vibe || !entry || !tip || !books) {
      return;
    }

    title.textContent = shelf.name;
    description.textContent = shelf.description;
    audience.textContent = shelf.audience;
    vibe.textContent = shelf.vibe;
    entry.textContent = shelf.entry;
    tip.textContent = shelf.tip;
    books.innerHTML = buildBookCards(
      shelf.books.map(function (book) {
        return Object.assign({}, book, {
          shelfSlug: shelf.slug
        });
      })
    );
  }

  function initBookDetail() {
    const params = new URLSearchParams(window.location.search);
    const shelfSlug = params.get("shelf");
    const bookSlug = params.get("book");
    const books = flattenBooks();
    const book = books.find(function (item) {
      return item.shelfSlug === shelfSlug && item.slug === bookSlug;
    }) || books[0];

    const cover = document.getElementById("book-cover");
    const title = document.getElementById("book-title");
    const author = document.getElementById("book-author");
    const shelfName = document.getElementById("book-shelf-name");
    const blurb = document.getElementById("book-blurb");
    const intro = document.getElementById("book-intro");
    const readingMoment = document.getElementById("book-reading-moment");
    const nextStep = document.getElementById("book-next-step");
    const backShelf = document.getElementById("book-back-shelf");
    const openShelf = document.getElementById("book-open-shelf");
    const related = document.getElementById("related-books");

    if (!cover || !title || !author || !shelfName || !blurb || !intro || !readingMoment || !nextStep || !backShelf || !openShelf || !related) {
      return;
    }

    cover.className = "book-cover large-cover " + book.coverTone;
    cover.innerHTML =
      '<span class="cover-mark">QIAOZUI PICK</span>' +
      "<strong>" + book.title + "</strong>" +
      "<em>" + book.coverLine + "</em>";
    title.textContent = "《" + book.title + "》";
    author.textContent = book.author;
    shelfName.textContent = book.shelfName;
    blurb.textContent = book.blurb;
    intro.textContent = book.intro;
    readingMoment.textContent = "适合在你想读到“" + book.coverLine.replaceAll(" / ", "、") + "”这种感觉时打开，也适合把它作为进入“" + book.shelfName + "”板块的第一本。";
    nextStep.textContent = "读完这本之后，可以回到“" + book.shelfName + "”书架继续往下读，翘嘴会优先建议你顺着同一种情绪或同类题材接着看。";
    backShelf.href = "./shelf.html?shelf=" + book.shelfSlug;
    openShelf.href = "./shelf.html?shelf=" + book.shelfSlug;

    const siblingBooks = books.filter(function (item) {
      return item.shelfSlug === book.shelfSlug && item.slug !== book.slug;
    });
    related.innerHTML = buildBookCards(siblingBooks);
  }

  if (page === "home") {
    initDirectEntries();
    buildShelfCards();
    initSearch();
    initMatcher();
    const count = document.getElementById("search-count");
    if (count) {
      count.textContent = "当前共 " + totalBookCount() + " 本可浏览图书";
    }
  }

  if (page === "shelf") {
    initShelfDetail();
  }

  if (page === "book") {
    initBookDetail();
  }
})();
