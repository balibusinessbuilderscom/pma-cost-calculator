(function () {
    'use strict';

    var RATE = 15800;

    // ── Sector Data ──
    var SECTORS = {
        'general-trading': {
            name: 'General Trading',
            capital: 1250000000,
            sectorLicense: 0,
            sectorLicenseLabel: 'None required',
            sectorDays: 0
        },
        'restaurant': {
            name: 'Restaurant / F&B',
            capital: 1250000000,
            sectorLicense: 5000000,
            sectorLicenseLabel: 'Food safety permit (BPOM)',
            sectorDays: 14
        },
        'construction': {
            name: 'Construction',
            capital: 10000000000,
            sectorLicense: 10000000,
            sectorLicenseLabel: 'Construction business license (SBU)',
            sectorDays: 21
        },
        'it-software': {
            name: 'IT / Software',
            capital: 1250000000,
            sectorLicense: 0,
            sectorLicenseLabel: 'None required',
            sectorDays: 0
        },
        'tourism': {
            name: 'Tourism / Hospitality',
            capital: 1250000000,
            sectorLicense: 3000000,
            sectorLicenseLabel: 'Tourism business license',
            sectorDays: 10
        },
        'education': {
            name: 'Education',
            capital: 2500000000,
            sectorLicense: 8000000,
            sectorLicenseLabel: 'Education operating permit',
            sectorDays: 30
        },
        'consulting': {
            name: 'Consulting',
            capital: 1250000000,
            sectorLicense: 0,
            sectorLicenseLabel: 'None required',
            sectorDays: 0
        },
        'manufacturing': {
            name: 'Manufacturing',
            capital: 10000000000,
            sectorLicense: 15000000,
            sectorLicenseLabel: 'Industrial business license + environmental permit',
            sectorDays: 30
        }
    };

    var ACCOUNTING_COSTS = { low: 1500000, medium: 2000000, high: 3000000 };

    // ── Helpers ──
    function formatIDR(n) { return 'Rp ' + Math.round(n).toLocaleString('id-ID'); }
    function formatUSD(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
    function $(id) { return document.getElementById(id); }

    // ── Tabs ──
    function initTabs() {
        var tabs = document.querySelectorAll('.pcc-tab');
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.remove('active'); });
                document.querySelectorAll('.pcc-tab-content').forEach(function (c) { c.classList.remove('active'); });
                tab.classList.add('active');
                document.getElementById('pcc-tab-' + tab.dataset.tab).classList.add('active');
            });
        });
    }

    // ── Formation Costs ──
    function getFormationCosts() {
        var sector = SECTORS[$('pcc-sector').value];
        var needsVO = $('pcc-virtual-office').checked;

        var items = [
            { name: 'Minimum Paid-up Capital *', cost: sector.capital },
            { name: 'Notary Fees (Deed of Establishment)', cost: 10000000 },
            { name: 'Ministry of Law & HR (AHU) Fee', cost: 1500000 },
            { name: 'Company Domicile Letter', cost: 3000000 },
            { name: 'Tax Registration (NPWP/PKP)', cost: 0 },
            { name: 'Business License (NIB via OSS)', cost: 0 },
        ];

        if (sector.sectorLicense > 0) {
            items.push({ name: sector.sectorLicenseLabel, cost: sector.sectorLicense });
        }

        items.push({ name: 'Legal / Agent Service Fee', cost: 25000000 });

        if (needsVO) {
            items.push({ name: 'Virtual Office (1 year)', cost: 10000000 });
        }

        return items;
    }

    function renderFormation() {
        var items = getFormationCosts();
        var tbody = document.querySelector('#pcc-cost-table tbody');
        tbody.innerHTML = '';
        var total = 0;

        items.forEach(function (item) {
            total += item.cost;
            var tr = document.createElement('tr');
            tr.innerHTML = '<td>' + item.name + '</td><td>' + (item.cost > 0 ? formatIDR(item.cost) : 'Free') + '</td><td>' + (item.cost > 0 ? formatUSD(item.cost / RATE) : 'Free') + '</td>';
            tbody.appendChild(tr);
        });

        $('pcc-total-idr').textContent = formatIDR(total);
        $('pcc-total-usd').textContent = formatUSD(total / RATE);

        return total;
    }

    // ── Timeline ──
    function renderTimeline() {
        var sector = SECTORS[$('pcc-sector').value];
        var container = $('pcc-timeline');
        container.innerHTML = '';

        var steps = [
            { name: 'Deed of Establishment', days: '3-5 days', desc: 'Notary drafts and signs the company deed' },
            { name: 'Ministry Approval (AHU)', days: '1-2 days', desc: 'Legal entity status from Ministry of Law & HR' },
            { name: 'Tax Registration (NPWP)', days: '3-5 days', desc: 'Company tax ID and PKP registration' },
            { name: 'OSS / NIB Registration', days: '1-3 days', desc: 'Business identification number via Online Single Submission' },
        ];

        if (sector.sectorDays > 0) {
            steps.push({ name: sector.sectorLicenseLabel, days: sector.sectorDays + ' days', desc: 'Sector-specific permit application and approval' });
        }

        steps.push({ name: 'Bank Account Opening', days: '7-14 days', desc: 'Corporate bank account + capital deposit' });

        var minTotal = 15 + sector.sectorDays;
        var maxTotal = 29 + sector.sectorDays;
        var minWeeks = Math.ceil(minTotal / 7);
        var maxWeeks = Math.ceil(maxTotal / 7);

        steps.forEach(function (step) {
            var div = document.createElement('div');
            div.className = 'pcc-timeline-step';
            div.innerHTML =
                '<div class="pcc-timeline-dot"></div>' +
                '<div class="pcc-timeline-content">' +
                    '<span class="pcc-timeline-name">' + step.name + '</span>' +
                    '<span class="pcc-timeline-duration">' + step.days + '</span>' +
                    '<p class="pcc-timeline-desc">' + step.desc + '</p>' +
                '</div>';
            container.appendChild(div);
        });

        $('pcc-timeline-total').textContent = minWeeks + '-' + maxWeeks + ' weeks (' + minTotal + '-' + maxTotal + ' business days)';
    }

    // ── Compliance Costs ──
    function getComplianceCosts() {
        var txnVol = $('pcc-txn-volume').value;
        var foreignEmp = $('pcc-foreign-employee').checked;
        var voRenewal = $('pcc-vo-renewal').checked;
        var monthlyAccounting = ACCOUNTING_COSTS[txnVol];

        var items = [
            { name: 'Monthly Accounting (' + txnVol + ' volume)', cost: monthlyAccounting * 12 },
            { name: 'Annual Corporate Tax Filing', cost: 3500000 },
            { name: 'Annual Report Filing', cost: 1500000 },
        ];

        if (foreignEmp) {
            items.push({ name: 'RPTKA (Foreign Worker Plan)', cost: 5000000 });
            items.push({ name: 'IMTA Fee (per worker/year)', cost: 1200 * RATE }); // $1,200 USD
        }

        if (voRenewal) {
            items.push({ name: 'Virtual Office Renewal', cost: 10000000 });
        }

        return items;
    }

    function renderCompliance() {
        var items = getComplianceCosts();
        var tbody = document.querySelector('#pcc-compliance-table tbody');
        tbody.innerHTML = '';
        var total = 0;

        items.forEach(function (item) {
            total += item.cost;
            var tr = document.createElement('tr');
            tr.innerHTML = '<td>' + item.name + '</td><td>' + formatIDR(item.cost) + '</td><td>' + formatUSD(item.cost / RATE) + '</td>';
            tbody.appendChild(tr);
        });

        $('pcc-annual-idr').textContent = formatIDR(total);
        $('pcc-annual-usd').textContent = formatUSD(total / RATE);

        return total;
    }

    function renderYear1() {
        var formation = renderFormation();
        var compliance = renderCompliance();
        var year1 = formation + compliance;

        $('pcc-y1-formation').textContent = formatUSD(formation / RATE);
        $('pcc-y1-compliance').textContent = formatUSD(compliance / RATE);
        $('pcc-y1-total').textContent = formatUSD(year1 / RATE);
    }

    // ── Packages ──
    function renderPackages() {
        var sector = SECTORS[$('pcc-sector').value];
        var notary = 10000000;
        var govFees = 4500000;
        var legal = 25000000;
        var accounting12 = ACCOUNTING_COSTS.medium * 12;
        var taxFiling = 3500000;
        var workPermit = 5000000 + (1200 * RATE);
        var vo = 10000000;

        var diy = notary + govFees + sector.sectorLicense;
        var basic = diy + legal + accounting12 + taxFiling;
        var full = basic + workPermit + vo;

        $('pcc-pkg-diy').textContent = formatUSD(diy / RATE);
        $('pcc-pkg-basic').textContent = formatUSD(basic / RATE);
        $('pcc-pkg-full').textContent = formatUSD(full / RATE);
    }

    // ── Recalculate all ──
    function recalcAll() {
        renderYear1();
        renderTimeline();
        renderPackages();
    }

    // ── Init ──
    document.addEventListener('DOMContentLoaded', function () {
        initTabs();

        $('pcc-sector').addEventListener('change', recalcAll);
        $('pcc-virtual-office').addEventListener('change', recalcAll);
        $('pcc-txn-volume').addEventListener('change', recalcAll);
        $('pcc-foreign-employee').addEventListener('change', recalcAll);
        $('pcc-vo-renewal').addEventListener('change', recalcAll);

        recalcAll();
    });
})();
