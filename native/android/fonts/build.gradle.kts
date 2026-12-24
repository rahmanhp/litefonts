import groovy.json.JsonSlurper

plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.maven.publish)
}

// One version for the site and every package: the one in the package.json at the root of the repository.
val packageJson = providers.fileContents(rootProject.layout.projectDirectory.file("../../package.json")).asText
val liteVersion = packageJson.map { (JsonSlurper().parseText(it) as Map<*, *>)["version"] as String }.get()

android {
    namespace = "liteds.fonts"
    compileSdk = 36

    defaultConfig {
        minSdk = 23
    }

    resourcePrefix = "lite_"

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
    }
}

kotlin {
    explicitApi()
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_11
    }
}

dependencies {
    api(libs.compose.ui.text)

    testImplementation(libs.compose.runtime)
    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
}

mavenPublishing {
    publishToMavenCentral()
    // Only the release workflow has the key; local and test builds stay unsigned.
    if (providers.gradleProperty("signingInMemoryKey").isPresent) signAllPublications()

    coordinates("io.github.rahmanhp", "liteds-fonts", liteVersion)

    pom {
        name = "Lite Fonts for Android"
        description = "Lite Sans, Lite Mono and Lite Serif for Jetpack Compose: three open font families that share one line box, in seven weights, upright and italic."
        url = "https://litefonts.vercel.app"
        inceptionYear = "2026"
        licenses {
            license {
                name = "SIL Open Font License, Version 1.1"
                url = "https://openfontlicense.org"
                distribution = "repo"
            }
        }
        developers {
            developer {
                id = "rahmanhp"
                name = "Rahman HP"
                url = "https://github.com/rahmanhp"
            }
        }
        scm {
            url = "https://github.com/rahmanhp/litefonts"
            connection = "scm:git:https://github.com/rahmanhp/litefonts.git"
            developerConnection = "scm:git:https://github.com/rahmanhp/litefonts.git"
        }
        issueManagement {
            system = "GitHub"
            url = "https://github.com/rahmanhp/litefonts/issues"
        }
    }
}
