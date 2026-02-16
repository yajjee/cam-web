module.exports = function (grunt) {
  let changedHtmlFile = null;
  grunt.initConfig({
    pkg: grunt.file.readJSON("package.json"),

    sass: {
      dist: {
        options: { style: "compressed" },
        files: { "frontend/css/style.css": "frontend/css/main.scss" }
      }
    },

    shell: {
      closure: {
        command:
          "npx google-closure-compiler " +
          "--js frontend/js/bundle.js " +
          "--js_output_file frontend/js/min.js " +
          "--compilation_level ADVANCED_OPTIMIZATIONS " +
          "--language_out ECMASCRIPT_NEXT " +
          "--externs frontend/js/dependencies/externs.js"
      }
    },

    watch: {
        css: {
            files: ["frontend/css/**/*.scss"],
            tasks: ["sass"]
        }
    }

  });

  grunt.loadNpmTasks("grunt-contrib-sass");
  grunt.loadNpmTasks("grunt-contrib-watch");

  grunt.registerTask("default", [
    "sass",
    "watch"
  ]);

  grunt.registerTask("build", [
  "sass",
]);


  grunt.event.on("watch", function (action, filepath) {
    if (filepath.endsWith(".html")) {
      changedHtmlFile = filepath;
    }
  });
};
