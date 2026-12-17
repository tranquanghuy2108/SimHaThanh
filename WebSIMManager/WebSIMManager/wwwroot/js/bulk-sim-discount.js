(function () {
    const number = value => Number(String(value ?? '').replaceAll(',', '').trim());
    const field = (index, name) => document.getElementById(`SimInfosInOrders_${index}__${name}`);

    document.addEventListener('click', event => {
        const button = event.target.closest('.bulk-discount-apply');
        if (!button) return;

        const controls = button.closest('.bulk-discount-cell');
        const buyer = controls.dataset.bulkSide === 'buyer';
        const amountMode = button.dataset.mode === 'amount';
        const input = controls.querySelector(amountMode ? '.bulk-discount-amount' : '.bulk-discount-percent');
        const value = number(input.value);
        if (input.value.trim() === '' || !Number.isFinite(value) || value < 0 || (!amountMode && value > 100) || (amountMode && !Number.isInteger(value))) {
            input.setCustomValidity(amountMode
                ? 'Nhập số tiền chiết khấu không âm, tính theo đồng.'
                : 'Nhập phần trăm chiết khấu từ 0 đến 100.');
            input.reportValidity();
            input.setCustomValidity('');
            return;
        }

        const rows = [...document.querySelectorAll('#myTable tbody tr')];
        const priceName = buyer ? 'PriceOfSim' : 'PriceOfAgent';
        const discountName = buyer ? 'DiscountOfSim' : 'DiscountOfAgent';
        const moneyName = buyer ? 'PriceOfDiscount' : 'PriceOfDiscountAgent';
        const afterName = buyer ? 'PriceAfterDiscount' : 'PriceAfterDiscountAgent';
        const changes = [];

        for (let index = 0; index < rows.length; index++) {
            const price = number(field(index, priceName)?.value);
            if (!Number.isFinite(price) || price < 0) {
                alert(`Giá SIM ở dòng ${index + 1} không hợp lệ.`);
                return;
            }
            const discountMoney = amountMode ? value : Math.round(price * value / 100);
            if (discountMoney > price) {
                alert(`Tiền CK vượt giá SIM ở dòng ${index + 1}. Vui lòng nhập giá trị thấp hơn.`);
                input.focus();
                return;
            }
            changes.push({
                index,
                price,
                discountMoney,
                percent: amountMode ? (price === 0 ? 0 : discountMoney / price * 100) : value
            });
        }

        for (const change of changes) {
            field(change.index, discountName).value = Number(change.percent.toFixed(6)).toString();
            field(change.index, moneyName).value = change.discountMoney;
            field(change.index, afterName).value = change.price - change.discountMoney;
        }

        if (buyer) {
            let total = 0;
            for (const change of changes) {
                total += change.price - change.discountMoney;
                total += number(field(change.index, 'SimEmbryoFee')?.value) || 0;
                total += number(field(change.index, 'SimServiceFee')?.value) || 0;
            }
            document.getElementById('totalPriceOfSim').value = total;
            document.getElementById('tongGiaSim').textContent = formatCurrency(total);
            if (document.getElementById('PayOrderType')?.value === 'Installment') {
                OnChangeInstallmentPeriod();
            } else {
                OnPriceChange();
            }
        }
        fomatCurrencyInput();
    });
})();
