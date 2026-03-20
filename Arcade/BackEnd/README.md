# RRLMS Arcade Backend

Breadcrumbs: Arcade > BackEnd > README

## Purpose

Describe the standalone Arcade backend workspace that can later provide manifests, leaderboards, and service APIs without coupling the game loop to Python.

## Current Responsibilities

- health endpoint for local development and deployment checks
- cabinet manifest endpoint for future frontend discovery
- placeholder leaderboard endpoint for cabinet-specific services

## Scope Guardrail

The backend must stay optional for core gameplay. Browser-playable cabinets should still run if this service is unavailable.