(function () {
  const csrf = window.CSRF_TOKEN || "";

  function headers(extra) {
    return Object.assign({ "X-CSRF-Token": csrf }, extra || {});
  }

  async function request(url, options) {
    const response = await fetch(url, options);
    const type = response.headers.get("content-type") || "";
    const payload = type.includes("application/json") ? await response.json() : await response.text();
    if (!response.ok) {
      const message = payload && payload.error ? payload.error : "The request failed.";
      throw new Error(message);
    }
    return payload;
  }

  function refreshFilter(form) {
    const target = document.querySelector(form.dataset.liveFilter);
    if (!target) {
      return;
    }

    const activeTab = target.id === "results"
      ? document.querySelector(".tab.is-active")?.dataset.tab
      : null;
    const params = new URLSearchParams(new FormData(form));
    params.set("partial", "1");

    request(form.action + "?" + params.toString())
      .then(function (html) {
        target.innerHTML = html;
        if (activeTab) {
          activateTab(activeTab);
        }
      })
      .catch(function () {
        target.insertAdjacentHTML("afterbegin", '<p class="field-error">Could not refresh this list.</p>');
      });
  }

  function activateTab(selector) {
    document.querySelectorAll(".tab").forEach(function (tab) {
      tab.classList.toggle("is-active", tab.dataset.tab === selector);
    });
    document.querySelectorAll(".tab-pane").forEach(function (pane) {
      pane.classList.toggle("is-active", "#" + pane.id === selector);
    });
  }

  document.querySelector("[data-nav-toggle]")?.addEventListener("click", function () {
    const panel = document.getElementById("nav");
    const open = panel.classList.toggle("is-open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.addEventListener("click", function (event) {
    const collapse = event.target.closest("[data-collapse]");
    if (collapse) {
      document.querySelector(collapse.dataset.collapse)?.classList.toggle("is-collapsed");
    }

    const tab = event.target.closest("[data-tab]");
    if (tab) {
      activateTab(tab.dataset.tab);
    }

    const calendar = event.target.closest("[data-calendar]");
    if (calendar) {
      event.preventDefault();
      const url = new URL(calendar.href);
      url.searchParams.set("partial", "1");
      request(url.toString()).then(function (html) {
        document.getElementById("calendar").innerHTML = html;
        history.replaceState(null, "", calendar.href);
      });
    }
  });

  document.addEventListener("submit", function (event) {
    const form = event.target;
    if (form.matches("[data-live-filter]")) {
      event.preventDefault();
      refreshFilter(form);
    }

    if (form.matches("[data-confirm]") && !window.confirm(form.dataset.confirm)) {
      event.preventDefault();
    }
  });

  let timer = null;
  document.addEventListener("input", function (event) {
    const form = event.target.closest("[data-live-filter]");
    if (!form) {
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(function () {
      refreshFilter(form);
    }, 200);
  });

  document.addEventListener("change", function (event) {
    const form = event.target.closest("[data-live-filter]");
    if (form) {
      refreshFilter(form);
    }
    if (event.target.matches("[data-autosubmit]")) {
      event.target.form?.submit();
    }
  });

  document.addEventListener("dragstart", function (event) {
    const card = event.target.closest(".kanban-card");
    if (!card) {
      return;
    }
    event.dataTransfer.setData("text/plain", String(card.dataset.id));
    event.dataTransfer.effectAllowed = "move";
  });

  document.addEventListener("dragover", function (event) {
    const column = event.target.closest(".kanban-col");
    if (!column) {
      return;
    }
    event.preventDefault();
    column.classList.add("drag-over");
  });

  document.addEventListener("dragleave", function (event) {
    event.target.closest(".kanban-col")?.classList.remove("drag-over");
  });

  document.addEventListener("drop", function (event) {
    const column = event.target.closest(".kanban-col");
    if (!column) {
      return;
    }
    event.preventDefault();
    column.classList.remove("drag-over");
    request("api/stage.php", {
      method: "POST",
      headers: headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        id: Number(event.dataTransfer.getData("text/plain")),
        stage: column.dataset.stage,
      }),
    }).then(function () {
      const form = document.getElementById("filters");
      if (form) {
        refreshFilter(form);
      }
    });
  });

  document.addEventListener("click", function (event) {
    const button = event.target.closest("#stage-buttons [data-stage]");
    if (!button) {
      return;
    }
    const group = document.getElementById("stage-buttons");
    request("api/stage.php", {
      method: "POST",
      headers: headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        id: Number(group.dataset.application),
        stage: button.dataset.stage,
      }),
    }).then(function () {
      group.querySelectorAll(".btn").forEach(function (item) {
        item.classList.remove("btn-dark");
        item.classList.add("btn-outline");
      });
      button.classList.remove("btn-outline");
      button.classList.add("btn-dark");
    });
  });

  document.getElementById("details-form")?.addEventListener("submit", function (event) {
    event.preventDefault();
    request("api/details.php", {
      method: "POST",
      headers: headers(),
      body: new URLSearchParams(new FormData(this)),
    }).then(function () {
      document.getElementById("details-status").textContent = "Saved.";
    });
  });

  document.getElementById("note-form")?.addEventListener("submit", function (event) {
    event.preventDefault();
    const form = this;
    request("api/notes.php", {
      method: "POST",
      headers: headers(),
      body: new URLSearchParams(new FormData(form)),
    }).then(function (note) {
      const item = document.createElement("li");
      item.className = "mb-2";
      item.append(document.createTextNode(note.body));
      item.append(document.createElement("br"));
      const stamp = document.createElement("span");
      stamp.className = "muted";
      stamp.textContent = note.created_at;
      item.append(stamp);
      document.getElementById("note-list").prepend(item);
      form.reset();
    });
  });

  document.getElementById("interview-form")?.addEventListener("submit", function (event) {
    event.preventDefault();
    const form = this;
    request("api/interviews.php", {
      method: "POST",
      headers: headers(),
      body: new URLSearchParams(new FormData(form)),
    }).then(function (interview) {
      const item = document.createElement("li");
      item.className = "mb-2";
      const label = document.createElement("strong");
      label.textContent = interview.scheduled_at;
      item.append(label);
      if (interview.interview_type) {
        item.append(document.createTextNode(" · " + interview.interview_type));
      }
      if (interview.prep_notes) {
        item.append(document.createElement("br"));
        item.append(document.createTextNode(interview.prep_notes));
      }
      document.getElementById("interview-list").append(item);
      form.reset();
    });
  });

  document.getElementById("document-form")?.addEventListener("submit", function (event) {
    event.preventDefault();
    const form = this;
    request("api/documents.php", {
      method: "POST",
      headers: headers(),
      body: new FormData(form),
    }).then(function (file) {
      const link = document.createElement("a");
      link.href = "download.php?id=" + file.id;
      link.textContent = file.name;
      const item = document.createElement("li");
      item.append(link);
      document.getElementById("document-list").prepend(item);
      form.reset();
    });
  });

  document.querySelectorAll("[data-validate]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      form.querySelectorAll(".field-error").forEach(function (node) {
        node.remove();
      });
      let valid = true;
      form.querySelectorAll("[required]").forEach(function (field) {
        if (String(field.value || "").trim() !== "") {
          return;
        }
        valid = false;
        const error = document.createElement("p");
        error.className = "field-error";
        error.textContent = "This field is required.";
        field.insertAdjacentElement("afterend", error);
      });
      if (!valid) {
        event.preventDefault();
      }
    });
  });
})();
