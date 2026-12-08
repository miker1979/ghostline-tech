const copyEmailButton = document.getElementById('copy-business-email');
const copyEmailStatus = document.getElementById('email-copy-status');

copyEmailButton?.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText('michael.robinson@ghostlinetech.com');
        copyEmailStatus.textContent = 'Email address copied.';
    } catch {
        const address = document.querySelector('.business-email-address');
        const selection = window.getSelection();
        if (address && selection) {
            const range = document.createRange();
            range.selectNodeContents(address);
            selection.removeAllRanges();
            selection.addRange(range);
        }
        copyEmailStatus.textContent = 'Select and copy the address above, then paste it into your email service.';
    }
});
