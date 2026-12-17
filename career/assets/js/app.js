$(function () {
  $.ajaxSetup({
    headers: { "X-CSRF-Token": window.CSRF_TOKEN || "" },
  });

  function refreshFilter(form) {
    const target = $(form).data("live-filter");
    const activeTab = target === "#results" ? $(".nav-tabs .nav-link.active").attr("data-bs-target") : null;
    $.get($(form).attr("action"), $(form).serialize() + "&partial=1").done(function (html) {
      $(target).html(html);
      if (activeTab) {
        $(target).find(".tab-pane").removeClass("show active");
        $(target).find(activeTab).addClass("show active");
      }
    });
  }

  $(document).on("submit", "[data-live-filter]", function (event) {
    event.preventDefault();
    refreshFilter(this);
  });

  let timer = null;
  $(document).on("input change", "[data-live-filter] :input", function () {
    const form = $(this).closest("form")[0];
    clearTimeout(timer);
    timer = setTimeout(function () {
      refreshFilter(form);
    }, 200);
  });

  $(document).on("dragstart", ".kanban-card", function (event) {
    event.originalEvent.dataTransfer.setData("text/plain", String($(this).data("id")));
    event.originalEvent.dataTransfer.effectAllowed = "move";
  });

  $(document).on("dragover", ".kanban-col", function (event) {
    event.preventDefault();
    $(this).addClass("drag-over");
  });

  $(document).on("dragleave drop", ".kanban-col", function () {
    $(this).removeClass("drag-over");
  });

  $(document).on("drop", ".kanban-col", function (event) {
    event.preventDefault();
    const id = event.originalEvent.dataTransfer.getData("text/plain");
    const stage = $(this).data("stage");
    $.ajax({
      url: "api/stage.php",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ id: Number(id), stage: stage }),
    }).done(function () {
      const form = document.getElementById("filters");
      if (form) refreshFilter(form);
    });
  });

  $(document).on("click", "#stage-buttons [data-stage]", function () {
    const button = $(this);
    $.ajax({
      url: "api/stage.php",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        id: Number($("#stage-buttons").data("application")),
        stage: button.data("stage"),
      }),
    }).done(function () {
      $("#stage-buttons .btn").removeClass("btn-dark").addClass("btn-outline-dark");
      button.removeClass("btn-outline-dark").addClass("btn-dark");
    });
  });

  $("#details-form").on("submit", function (event) {
    event.preventDefault();
    $.post("api/details.php", $(this).serialize()).done(function () {
      $("#details-status").text("Saved.");
    });
  });

  $("#note-form").on("submit", function (event) {
    event.preventDefault();
    const form = $(this);
    $.post("api/notes.php", form.serialize()).done(function (note) {
      const item = $("<li>", { class: "mb-2" });
      item.append(document.createTextNode(note.body));
      item.append($("<br>"));
      item.append($("<span>", { class: "text-secondary", text: note.created_at }));
      $("#note-list").prepend(item);
      form.find('[name="body"]').val("");
    });
  });

  $("#interview-form").on("submit", function (event) {
    event.preventDefault();
    const form = $(this);
    $.post("api/interviews.php", form.serialize()).done(function (interview) {
      const item = $("<li>", { class: "mb-2" });
      const label = $("<strong>", { text: interview.scheduled_at });
      item.append(label);
      if (interview.interview_type) {
        item.append(document.createTextNode(" · " + interview.interview_type));
      }
      if (interview.prep_notes) {
        item.append($("<br>"));
        item.append(document.createTextNode(interview.prep_notes));
      }
      $("#interview-list").append(item);
      form[0].reset();
    });
  });

  $("#document-form").on("submit", function (event) {
    event.preventDefault();
    const form = this;
    $.ajax({
      url: "api/documents.php",
      method: "POST",
      data: new FormData(form),
      processData: false,
      contentType: false,
    }).done(function (document) {
      const link = $("<a>", {
        href: "download.php?id=" + document.id,
        text: document.name,
      });
      $("#document-list").prepend($("<li>").append(link));
      form.reset();
    });
  });

  $(document).on("click", "[data-calendar]", function (event) {
    event.preventDefault();
    $.get(this.href, { partial: 1 }).done(function (html) {
      $("#calendar").html(html);
    });
    history.replaceState(null, "", this.href);
  });
});
