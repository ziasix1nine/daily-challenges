/**
 * waitForElement
 * 
 * Returns a Promise that resolves with the element once it appears in the DOM.
 * Uses MutationObserver for efficiency. Times out after a given duration.
 * 
 * Useful for waiting on dynamically rendered elements (modals, lazy content, etc.)
 * 
 * @param selector - CSS selector
 * @param options.timeout - Max wait time in ms (default: 10000)
 * @param options.root - Root to observe (default: document.body)
 * @returns Promise<Element>
 * 
 * @example
 * const modal = await waitForElement('.modal-dialog', { timeout: 5000 });
 * modal.focus();
 */

export interface WaitForElementOptions {
  timeout?: number;
  root?: Element | Document;
}

export function waitForElement(
  selector: string,
  options: WaitForElementOptions = {}
): Promise<Element> {
  const { timeout = 10_000, root = document.body } = options;

  return new Promise((resolve, reject) => {
    const existing = root.querySelector(selector);
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const el = root.querySelector(selector);
      if (el) {
        observer.disconnect();
        clearTimeout(timer);
        resolve(el);
      }
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
    });

    const timer = setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element "${selector}" not found within ${timeout}ms`));
    }, timeout);
  });
}

// Usage example
/*
async function focusModal() {
  try {
    const modal = await waitForElement('[role="dialog"]', { timeout: 3000 });
    (modal as HTMLElement).focus();
  } catch (err) {
    console.warn(err);
  }
}
*/
