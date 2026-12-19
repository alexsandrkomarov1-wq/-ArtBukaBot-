---
layout: default
title: Code Signing Policy · KOMAROVA_CORE
permalink: /code-signing-policy/
description: Public rules for building, verifying, signing and publishing KOMAROVA_CORE releases.
---
# Code Signing Policy

This page publishes the project's [Code Signing Policy](https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/blob/main/docs/CODE_SIGNING_POLICY.md), including source provenance, release verification, signing status, maintainer responsibility and outstanding controls.

**Current status:** Android release signing is verified by the build workflow. Windows is built unsigned unless Authenticode signing is configured and verified. Linux AppImage is unsigned. macOS arm64 DMG is unsigned and not notarized. The project owner has submitted a SignPath Foundation application; its review is pending. No SignPath certificate or integration is active. The repository has no LICENSE file and is not declared open-source, which may affect eligibility for programs requiring an OSI-approved license. Independent reviewer/approver separation is not established.

A successful CI run, checksum or update metadata file is not a digital signature.

[Open the latest downloads]({{ '/downloads/' | relative_url }}) · [Privacy Policy]({{ '/privacy/' | relative_url }})
