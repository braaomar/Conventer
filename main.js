
        const input = document.getElementById('oldAmount');
        const convertBtn = document.getElementById('convertBtn');
        const resultArea = document.getElementById('resultArea');
        const resultLabel = document.getElementById('resultLabel');
        const resultNumber = document.getElementById('resultNumber');
        const resultWords = document.getElementById('resultWords');
        const copyBtn = document.getElementById('copyBtn');
        const copyFeedback = document.getElementById('copyFeedback');
        const copyIcon = document.getElementById('copyIcon');
        const swapBtn = document.getElementById('swapBtn');
        const historyList = document.getElementById('historyList');
        const clearHistoryBtn = document.getElementById('clearHistoryBtn');

        let currentResult = 0;
        let isReverse = false;
        let conversionHistory = JSON.parse(localStorage.getItem('currencyHistory')) || [];

        // دالة التفقيط (تحويل الأرقام إلى كلمات)
        function numberToArabicWords(n) {
            if (n === 0) return "صفر";
            
            const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
            const tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
            const hundreds = ["", "مئة", "مئتان", "ثلاثمئة", "أربعمئة", "خمسمئة", "ستمئة", "سبعمئة", "ثمانمئة", "تسعمئة"];
            
            function convert(num) {
                if (num >= 1000000000) return convert(Math.floor(num / 1000000000)) + " مليار " + (num % 1000000000 !== 0 ? " و " + convert(num % 1000000000) : "");
                if (num >= 1000000) return convert(Math.floor(num / 1000000)) + " مليون " + (num % 1000000 !== 0 ? " و " + convert(num % 1000000) : "");
                if (num >= 1000) {
                    let prefix = "";
                    const thousands = Math.floor(num / 1000);
                    if (thousands === 1) prefix = "ألف";
                    else if (thousands === 2) prefix = "ألفان";
                    else if (thousands >= 3 && thousands <= 10) prefix = ones[thousands] + " آلاف";
                    else prefix = convert(thousands) + " ألف";
                    return prefix + (num % 1000 !== 0 ? " و " + convert(num % 1000) : "");
                }
                if (num >= 100) return hundreds[Math.floor(num / 100)] + (num % 100 !== 0 ? " و " + convert(num % 100) : "");
                if (num >= 20) return tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " و " + ones[num % 10] : "");
                return ones[num];
            }
            return convert(n);
        }

        function formatCurrency(num) {
            return new Intl.NumberFormat('ar-SY').format(num);
        }

        // معالجة المدخلات (أرقام فقط)
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^\d]/g, '');
        });

        // تنفيذ التحويل
        function performConversion() {
            const val = parseFloat(input.value);
            if (!isNaN(val)) {
                let result;
                if (isReverse) {
                    result = val * 100; // من الجديد إلى القديم
                    resultLabel.innerText = 'القيمة بعد إضافة صفرين';
                } else {
                    result = val / 100; // من القديم إلى الجديد
                    resultLabel.innerText = 'القيمة بعد حذف صفرين';
                }
                currentResult = result;
                resultNumber.innerText = formatCurrency(result);
                resultWords.innerText = `فقط ${numberToArabicWords(Math.floor(result))} ليرة سورية ${isReverse ? 'قديمة' : 'جديدة'} لا غير`;
                
                resultArea.classList.remove('hidden');
                resultArea.classList.remove('fade-in');
                void resultArea.offsetWidth;
                resultArea.classList.add('fade-in');
                
                // إضافة إلى السجل
                addToHistory(val, result, isReverse);
            } else {
                resultArea.classList.add('hidden');
            }
        }

        // وظيفة إضافة للسجل
        function addToHistory(input, output, reverse) {
            const historyItem = {
                input: input,
                output: output,
                type: reverse ? 'new-to-old' : 'old-to-new',
                timestamp: new Date().getTime()
            };
            
            conversionHistory.unshift(historyItem);
            if (conversionHistory.length > 10) {
                conversionHistory.pop();
            }
            
            localStorage.setItem('currencyHistory', JSON.stringify(conversionHistory));
            updateHistoryDisplay();
        }

        // تحديث عرض السجل
        function updateHistoryDisplay() {
            if (conversionHistory.length === 0) {
                historyList.innerHTML = '<p class="text-center text-slate-400 text-sm py-6">لا توجد تحويلات بعد</p>';
                return;
            }
            
            historyList.innerHTML = '';
            conversionHistory.forEach((item, index) => {
                const direction = item.type === 'new-to-old' ? '←' : '→';
                const type = item.type === 'new-to-old' ? 'جديد إلى قديم' : 'قديم إلى جديد';
                
                const div = document.createElement('div');
                div.className = 'history-item bg-slate-50 p-3 rounded-lg flex justify-between items-center hover:bg-slate-100 transition-colors';
                div.innerHTML = `
                    <div class="flex-1">
                        <div class="text-sm font-medium text-slate-700">
                            ${formatCurrency(item.input)} ${direction} ${formatCurrency(Math.round(item.output))}
                        </div>
                        <div class="text-xs text-slate-400">${type}</div>
                    </div>
                    <button class="text-blue-600 hover:text-blue-700 text-xs p-1" onclick="copyToClipboard('${item.output}')">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                    </button>
                `;
                historyList.appendChild(div);
            });
        }

        // وظيفة النسخ من السجل
        function copyToClipboard(text) {
            navigator.clipboard.writeText(text);
        }

        // زر التبديل
        swapBtn.addEventListener('click', () => {
            isReverse = !isReverse;
            const label = document.querySelector('label[for="oldAmount"]');
            if (isReverse) {
                label.innerText = 'أدخل المبلغ بالعملة الجديدة';
                swapBtn.classList.add('text-blue-700');
            } else {
                label.innerText = 'أدخل المبلغ بالعملة القديمة';
                swapBtn.classList.remove('text-blue-700');
            }
            input.value = '';
            resultArea.classList.add('hidden');
        });

        // حذف السجل
        clearHistoryBtn.addEventListener('click', () => {
            if (confirm('هل تريد حذف جميع التحويلات من السجل؟')) {
                conversionHistory = [];
                localStorage.removeItem('currencyHistory');
                updateHistoryDisplay();
            }
        });

        // تحديث السجل عند تحميل الصفحة
        updateHistoryDisplay();

        convertBtn.addEventListener('click', performConversion);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performConversion();
        });

        // وظيفة النسخ
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(currentResult.toString()).then(() => {
                copyFeedback.classList.remove('hidden');
                copyIcon.classList.add('hidden');
                setTimeout(() => {
                    copyFeedback.classList.add('hidden');
                    copyIcon.classList.remove('hidden');
                }, 2000);
            });
        });
