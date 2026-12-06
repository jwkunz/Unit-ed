plugins {
    id("com.android.application")
}

val projectVersion = rootProject.file("../VERSION").readText().trim()
val versionParts = projectVersion.split(".").map { it.toInt() }

android {
    namespace = "com.jwkunz.united"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.jwkunz.united"
        minSdk = 26
        targetSdk = 35
        versionCode = versionParts[0] * 10000 + versionParts[1] * 100 + versionParts[2]
        versionName = projectVersion
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/web-assets"))
}

val packageWeb by tasks.registering(Exec::class) {
    workingDir = rootProject.file("..")
    commandLine("bash", "./package.sh")
    onlyIf { !project.hasProperty("skipWebBuild") }
}

val copyWebAsset by tasks.registering(Copy::class) {
    dependsOn(packageWeb)
    from(rootProject.file("../dist/unit_ed_single_file.html")) {
        rename { "index.html" }
    }
    into(layout.buildDirectory.dir("generated/web-assets"))
}

tasks.named("preBuild") { dependsOn(copyWebAsset) }
