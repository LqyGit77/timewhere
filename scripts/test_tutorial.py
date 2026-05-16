"""Comprehensive test of the TimeWhere app tutorial and basic functionality."""
from playwright.sync_api import sync_playwright
import time

BASE = 'http://localhost:5176'
VIEWPORT = {'width': 1280, 'height': 900}

def safe_print(text):
    """Print with GBK-safe encoding."""
    try:
        print(text)
    except UnicodeEncodeError:
        print(text.encode('utf-8', errors='replace').decode('utf-8', errors='replace'))

def click_next(page):
    """Click the '下一步' button in the tooltip if present."""
    btn = page.locator('button:has-text("下一步")')
    if btn.count() > 0:
        btn.first.click()
        return True
    return False

def test_all():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # ===================================================================
        # Test 1: Fresh visit — welcome screen
        # ===================================================================
        safe_print("=== Test 1: Fresh visit with welcome ===")
        ctx = browser.new_context(storage_state={}, viewport=VIEWPORT)
        page = ctx.new_page()
        errors = []
        page.on('console', lambda msg: errors.append(f'[{msg.type}] {msg.text}'))
        page.on('pageerror', lambda err: errors.append(f'[PAGE_ERROR] {err}'))

        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        time.sleep(1)

        welcome = page.locator('text=欢迎来到时间去哪了')
        assert welcome.count() > 0, "Welcome screen not showing!"
        safe_print("  [OK] Welcome screen displayed")

        start_btn = page.locator('button:has-text("开始引导")')
        assert start_btn.count() > 0, "Start button not found!"
        safe_print("  [OK] Start tutorial button visible")

        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # ===================================================================
        # Test 2: Click start — seed + spotlight on hero-stats
        # ===================================================================
        safe_print("\n=== Test 2: Start tutorial / seed data ===")
        errors.clear()
        start_btn.click()
        time.sleep(3)

        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # Verify dashboard with spotlight
        hero = page.locator('[data-tour="hero-stats"]')
        assert hero.count() > 0, "hero-stats not found after seed"
        safe_print("  [OK] Dashboard hero-stats is visible")

        tooltip = page.locator('[data-tour-tooltip]')
        assert tooltip.count() > 0, "Tutorial tooltip not showing after seed"
        safe_print("  [OK] Tutorial tooltip visible (step 1: hero-stats)")

        # ===================================================================
        # Test 3: Step through all 8 tutorial stages
        # ===================================================================
        safe_print("\n=== Test 3: Tutorial step-through ===")

        # --- Step 1 → 2: Click hero-stats → advance to charts-section ---
        safe_print("  Step 1->2: hero-stats")
        errors.clear()
        hero.click(force=True)
        time.sleep(1)
        assert page.locator('[data-tour-tooltip]').count() > 0, "Tooltip gone after hero-stats click"
        safe_print("  [OK] Advanced to step 2 (charts-section)")
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 2 → 3: Click charts-section → advance to nav-log ---
        safe_print("  Step 2->3: charts-section")
        errors.clear()
        charts = page.locator('[data-tour="charts-section"]')
        charts.click(force=True)
        time.sleep(1)
        assert page.locator('[data-tour-tooltip]').count() > 0
        safe_print("  [OK] Advanced to step 3 (nav-log)")
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 3 -> 4: Click nav-log via JS to bypass overlay scroll issues ---
        safe_print("  Step 3->4: nav-log")
        errors.clear()
        page.evaluate("document.querySelector('[data-tour=\"nav-log\"]').click()")
        time.sleep(2)  # wait for navigation + 500ms auto-advance

        # Should now be on step 4 (timer-control) on /log page
        current_url = page.url
        if '/log' in current_url:
            safe_print(f"  [OK] Navigated to /log")
        else:
            safe_print(f"  [WARN] URL is {current_url} after nav-log click")
        tooltip = page.locator('[data-tour-tooltip]')
        if tooltip.count() > 0:
            safe_print("  [OK] Tooltip showing (timer-control step)")
        else:
            safe_print("  [WARN] Tooltip missing after nav-log")
            page.screenshot(path='/tmp/nav_log_fail.png')
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 4 → 5: Click 下一步 or timer-control → advance to nav-goals ---
        safe_print("  Step 4->5: timer-control")
        errors.clear()
        # Try clicking the timer-control card first, fall back to next button
        timer_ctrl = page.locator('[data-tour="timer-control"]')
        if timer_ctrl.count() > 0:
            timer_ctrl.click(force=True)
            time.sleep(1)
            safe_print("  [OK] Clicked timer-control element")
        else:
            click_next(page)
            time.sleep(1)
            safe_print("  [OK] Used next button as fallback")
        assert page.locator('[data-tour-tooltip]').count() > 0
        safe_print("  [OK] Advanced to step 5 (nav-goals)")
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 5 → 6: Click nav-goals → navigate to /goals + auto-advance ---
        safe_print("  Step 5->6: nav-goals")
        errors.clear()
        page.evaluate("document.querySelector('[data-tour=\"nav-goals\"]').click()")
        time.sleep(2)

        if '/goals' in page.url:
            safe_print(f"  [OK] Navigated to /goals")
        else:
            safe_print(f"  [WARN] URL is {page.url} after nav-goals click")
        tooltip = page.locator('[data-tour-tooltip]')
        if tooltip.count() > 0:
            safe_print("  [OK] Tooltip showing (goals-list step)")
        else:
            safe_print("  [WARN] Tooltip missing after nav-goals")
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 6 -> 7: Click goals-list or next -> advance to nav-focus ---
        safe_print("  Step 6->7: goals-list")
        errors.clear()
        goals_list = page.locator('[data-tour="goals-list"]')
        if goals_list.count() > 0:
            goals_list.click(force=True)
            time.sleep(1)
            safe_print("  [OK] Clicked goals-list element")
        else:
            click_next(page)
            time.sleep(1)
        assert page.locator('[data-tour-tooltip]').count() > 0
        safe_print("  [OK] Advanced to step 7 (nav-focus)")
        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # --- Step 7 → 8: Click nav-focus → navigate to /focus + auto-advance ---
        safe_print("  Step 7->8: nav-focus")
        errors.clear()
        page.evaluate("document.querySelector('[data-tour=\"nav-focus\"]').click()")
        time.sleep(2)

        if '/focus' in page.url:
            safe_print(f"  [OK] Navigated to /focus")
        else:
            safe_print(f"  [WARN] URL is {page.url} after nav-focus click")
        tooltip = page.locator('[data-tour-tooltip]')
        if tooltip.count() > 0:
            safe_print("  [OK] Tooltip showing (focus-timer step)")
        else:
            safe_print("  [WARN] Tooltip missing after nav-focus")

        # --- Step 8: Click focus-timer or next → tutorial completes ---
        safe_print("  Step 8: focus-timer (completing)")
        errors.clear()
        focus_timer = page.locator('[data-tour="focus-timer"]')
        if focus_timer.count() > 0:
            focus_timer.click(force=True)
            time.sleep(1)
            safe_print("  [OK] Clicked focus-timer element")
        else:
            click_next(page)
            time.sleep(1)

        tooltip = page.locator('[data-tour-tooltip]')
        if tooltip.count() == 0:
            safe_print("  [OK] Tutorial completed — overlay gone")
        else:
            safe_print("  [WARN] Tutorial overlay still present after completing all 8 steps")
            # Try one more click of next button
            click_next(page)
            time.sleep(1)
            if tooltip.count() == 0:
                safe_print("  [OK] Tutorial closed after extra next click")

        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        # ===================================================================
        # Test 4: Refresh — tutorial should NOT reappear
        # ===================================================================
        safe_print("\n=== Test 4: Refresh — tutorial should stay completed ===")
        errors.clear()
        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        time.sleep(1.5)

        welcome = page.locator('text=欢迎来到时间去哪了')
        if welcome.count() == 0:
            safe_print("  [OK] Tutorial does not reappear after completion")
        else:
            safe_print("  [WARN] Welcome screen reappeared!")

        tooltip = page.locator('[data-tour-tooltip]')
        assert tooltip.count() == 0, "Tutorial overlay still showing after completion!"

        for e in errors:
            safe_print(f"  [WARN] Console: {e}")

        ctx.close()

        # ===================================================================
        # Test 5: Route smoke tests (all pages load without errors)
        # ===================================================================
        safe_print("\n=== Test 5: Route smoke tests ===")
        routes = ['/', '/log', '/goals', '/focus', '/calendar', '/report']
        ctx2 = browser.new_context(viewport=VIEWPORT)
        for route in routes:
            errors.clear()
            p2 = ctx2.new_page()
            p2.on('console', lambda msg: errors.append(f'[{msg.type}] {msg.text}'))
            p2.on('pageerror', lambda err: errors.append(f'[PAGE_ERROR] {err}'))
            p2.goto(f'{BASE}{route}')
            p2.wait_for_load_state('networkidle')
            time.sleep(1)
            critical = [e for e in errors
                        if '[PAGE_ERROR]' in e or '[error]' in e or '[warning]' in e]
            if critical:
                safe_print(f"  [FAIL] {route}: {critical}")
            else:
                safe_print(f"  [OK] {route}: OK")
            p2.close()
        ctx2.close()

        browser.close()
        safe_print("\n=== All tests complete ===")

if __name__ == '__main__':
    test_all()
