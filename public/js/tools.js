$(function () {
  const $list = $("#tool-list");
  const $source = $("#source");
  const $error = $("#form-error");

  function render(tools) {
    $list.empty();
    tools.forEach(function (tool) {
      const $col = $("<div>", { class: "col-sm-6 col-lg-4" });
      const $card = $("<article>", { class: "card tool-card" });
      const $body = $("<div>", { class: "card-body" });
      $body.append($("<span>", { class: "category", text: tool.category }));
      $body.append($("<h2>", { class: "h4 mb-0", text: tool.name }));
      $card.append($body);
      $col.append($card);
      $list.append($col);
    });
  }

  function loadTools() {
    $.ajax({
      url: "/api/tools",
      method: "GET",
      dataType: "json",
    })
      .done(function (data) {
        render(data.tools || []);
        $source.text(
          data.source === "mysql"
            ? "Loaded from MySQL through PHP"
            : "Showing the project list. Start MySQL and PHP to store new tools.",
        );
      })
      .fail(function () {
        $source.text("The tools request failed.");
      });
  }

  $("#tool-form").on("submit", function (event) {
    event.preventDefault();
    $error.text("");

    $.ajax({
      url: "/api/tools",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        name: $("#tool-name").val(),
        category: $("#tool-category").val(),
      }),
    })
      .done(function () {
        $("#tool-form")[0].reset();
        loadTools();
      })
      .fail(function (xhr) {
        const message = xhr.responseJSON && xhr.responseJSON.error;
        $error.text(message || "Could not save that tool.");
      });
  });

  loadTools();
});
