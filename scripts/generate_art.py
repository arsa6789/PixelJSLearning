#!/usr/bin/env python3
"""Regenerate every original asset used by JavaScript Adventure.

Usage: python3 scripts/generate_art.py
"""
import art_characters
import art_props
import art_scenes
import art_scenes2

if __name__ == "__main__":
    art_characters.hero_sheet()
    art_characters.npc_sheets()
    art_props.generate()
    for fn in [art_scenes.scene_village, art_scenes.scene_mountains, art_scenes.scene_forest,
               art_scenes.scene_ocean, art_scenes.scene_desert]:
        fn()
    art_scenes2.generate()
    print("All original assets generated in public/assets/")
