.
├── app
│   ├── build.gradle.kts
│   └── src
│       └── main
│           ├── AndroidManifest.xml
│           ├── java
│           │   └── app
│           │       └── aqa
│           │           ├── AQAApplication.kt
│           │           ├── data
│           │           │   ├── local
│           │           │   │   ├── AQADatabase.kt
│           │           │   │   ├── QuestionDao.kt
│           │           │   │   └── QuestionEntity.kt
│           │           │   ├── remote
│           │           │   │   └── SupabaseApi.kt
│           │           │   └── repository
│           │           │       └── QuestionRepository.kt
│           │           ├── di
│           │           │   ├── DatabaseModule.kt
│           │           │   └── NetworkModule.kt
│           │           ├── MainActivity.kt
│           │           ├── ui
│           │           │   ├── screens
│           │           │   │   └── inbox
│           │           │   │       └── InboxScreen.kt
│           │           │   └── theme
│           │           │       ├── Theme.kt
│           │           │       └── Type.kt
│           │           └── viewmodel
│           │               └── InboxViewModel.kt
│           └── res
│               ├── drawable
│               ├── mipmap-hdpi
│               ├── values
│               └── xml
├── build
│   └── reports
│       └── problems
│           └── problems-report.html
├── build.gradle.kts
├── gradle
│   └── libs.versions.toml
├── local.properties
├── settings.gradle.kts
└── xd.md

26 directories, 21 files
