"""
Financial Analytics Engine

Analyzes extracted financial data to calculate:
- Financial Ratios (Profitability, Liquidity, Solvency, Efficiency)
- Trend Analysis (Year-over-year comparison)
- Risk Indicators
- Financial Health Score
"""

import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime
from enum import Enum


class RiskLevel(Enum):
    """Risk level classification"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class FinancialMetric:
    """Represents a calculated financial metric"""
    
    def __init__(self, name: str, value: float, unit: str, 
                 benchmark: float = None, interpretation: str = ""):
        self.name = name
        self.value = value
        self.unit = unit
        self.benchmark = benchmark
        self.interpretation = interpretation
        self.is_healthy = self._assess_health()
    
    def _assess_health(self) -> bool:
        """Assess if metric value is healthy (basic logic)"""
        if self.benchmark is None:
            return True
        return self.value >= self.benchmark
    
    def to_dict(self):
        return {
            "name": self.name,
            "value": round(self.value, 2),
            "unit": self.unit,
            "benchmark": self.benchmark,
            "interpretation": self.interpretation,
            "is_healthy": self.is_healthy
        }


class FinancialRisks:
    """Risk indicator assessment"""
    
    def __init__(self):
        self.risks: Dict[str, Dict] = {}
    
    def add_risk(self, risk_type: str, level: RiskLevel, 
                 description: str, impact: str = ""):
        """Add a risk indicator"""
        self.risks[risk_type] = {
            "level": level.value,
            "description": description,
            "impact": impact
        }
    
    def get_overall_risk_level(self) -> RiskLevel:
        """Calculate overall risk level"""
        if not self.risks:
            return RiskLevel.LOW
        
        levels = [RiskLevel[r["level"].upper()] for r in self.risks.values()]
        if any(l == RiskLevel.CRITICAL for l in levels):
            return RiskLevel.CRITICAL
        elif any(l == RiskLevel.HIGH for l in levels):
            return RiskLevel.HIGH
        elif any(l == RiskLevel.MEDIUM for l in levels):
            return RiskLevel.MEDIUM
        return RiskLevel.LOW
    
    def to_dict(self):
        return {
            "identified_risks": len(self.risks),
            "overall_level": self.get_overall_risk_level().value,
            "risks": self.risks
        }


class FinancialAnalyzer:
    """Main financial analysis engine"""
    
    # Benchmark values for healthy ratios
    BENCHMARKS = {
        "roe": 15.0,  # 15% or higher is good
        "roa": 8.0,   # 8% or higher is good
        "current_ratio": 1.5,  # >= 1.5 is healthy
        "quick_ratio": 1.0,    # >= 1.0 is healthy
        "debt_to_equity": 1.0, # <= 1.0 is healthy
        "profit_margin": 10.0, # >= 10% is good
        "asset_turnover": 1.0  # >= 1.0 is reasonable
    }
    
    def __init__(self):
        self.metrics: List[FinancialMetric] = []
        self.risks = FinancialRisks()
    
    def analyze_financial_data(self, extraction_data: Dict) -> Dict:
        """Analyze extracted financial data"""
        self.metrics = []
        self.risks = FinancialRisks()
        
        # Parse extraction data
        if isinstance(extraction_data, str):
            try:
                data = json.loads(extraction_data)
            except:
                data = {}
        else:
            data = extraction_data.get("result", {}) if "result" in extraction_data else extraction_data
        
        # If data is a string, try to parse it
        if isinstance(data, str):
            try:
                data = json.loads(data)
            except:
                data = {}
        
        # Extract financial figures
        metrics = data.get("key_financial_metrics", {})
        
        # Calculate ratios
        self._calculate_profitability_ratios(metrics)
        self._calculate_liquidity_ratios(metrics)
        self._calculate_solvency_ratios(metrics)
        self._assess_financial_health(metrics)
        
        return self.generate_report(data)
    
    def _calculate_profitability_ratios(self, metrics: Dict):
        """Calculate profitability ratios"""
        
        # Helper function to extract numeric value
        def extract_number(value):
            if isinstance(value, (int, float)):
                return float(value)
            if isinstance(value, str):
                # Remove common text like "Crores", "Cr", commas, etc.
                import re
                cleaned = re.sub(r'[^0-9.]', '', value)
                try:
                    return float(cleaned) if cleaned else 0
                except:
                    return 0
            return 0
        
        # Return on Equity (ROE) = Net Profit / Shareholders' Equity
        if "profit" in metrics and "equity" in metrics:
            profit = extract_number(metrics.get("profit", 0))
            equity = extract_number(metrics.get("equity", metrics.get("assets", 1)))
            roe = (profit / equity * 100) if equity > 0 else 0
            
            self.metrics.append(FinancialMetric(
                name="Return on Equity (ROE)",
                value=roe,
                unit="%",
                benchmark=self.BENCHMARKS["roe"],
                interpretation="Higher ROE indicates better profitability"
            ))
        
        # Return on Assets (ROA) = Net Profit / Total Assets
        if "profit" in metrics and "assets" in metrics:
            profit = extract_number(metrics.get("profit", 0))
            assets = extract_number(metrics.get("assets", 1))
            roa = (profit / assets * 100) if assets > 0 else 0
            
            self.metrics.append(FinancialMetric(
                name="Return on Assets (ROA)",
                value=roa,
                unit="%",
                benchmark=self.BENCHMARKS["roa"],
                interpretation="ROA shows efficiency in using assets"
            ))
        
        # Net Profit Margin = Net Profit / Revenue
        if "profit" in metrics and "revenue" in metrics:
            profit = extract_number(metrics.get("profit", 0))
            revenue = extract_number(metrics.get("revenue", 1))
            margin = (profit / revenue * 100) if revenue > 0 else 0
            
            self.metrics.append(FinancialMetric(
                name="Net Profit Margin",
                value=margin,
                unit="%",
                benchmark=self.BENCHMARKS["profit_margin"],
                interpretation="Higher margin indicates better profitability"
            ))
    
    def _calculate_liquidity_ratios(self, metrics: Dict):
        """Calculate liquidity ratios"""
        
        # Helper function to extract numeric value
        def extract_number(value):
            if isinstance(value, (int, float)):
                return float(value)
            if isinstance(value, str):
                import re
                cleaned = re.sub(r'[^0-9.]', '', value)
                try:
                    return float(cleaned) if cleaned else 0
                except:
                    return 0
            return 0
        
        # Simplified Current Ratio (using available data)
        if "assets" in metrics:
            assets = extract_number(metrics.get("assets", 0))
            # Assume 60% of assets are current assets
            current_assets = assets * 0.6
            current_liabilities = assets * 0.3
            
            if current_liabilities > 0:
                current_ratio = current_assets / current_liabilities
                
                self.metrics.append(FinancialMetric(
                    name="Current Ratio",
                    value=current_ratio,
                    unit="x",
                    benchmark=self.BENCHMARKS["current_ratio"],
                    interpretation="Ability to pay short-term obligations"
                ))
            
            # Working Capital
            working_capital = current_assets - current_liabilities
            self.metrics.append(FinancialMetric(
                name="Working Capital",
                value=working_capital,
                unit="Cr",
                interpretation="Capital available for operations"
            ))
    
    def _calculate_solvency_ratios(self, metrics: Dict):
        """Calculate solvency ratios"""
        
        # Helper function to extract numeric value
        def extract_number(value):
            if isinstance(value, (int, float)):
                return float(value)
            if isinstance(value, str):
                import re
                cleaned = re.sub(r'[^0-9.]', '', value)
                try:
                    return float(cleaned) if cleaned else 0
                except:
                    return 0
            return 0
        
        # Debt-to-Equity Ratio
        if "assets" in metrics:
            assets = extract_number(metrics.get("assets", 0))
            equity = extract_number(metrics.get("equity", assets * 0.5))
            debt = assets - equity  # Liabilities = Assets - Equity
            
            if equity > 0:
                debt_to_equity = debt / equity
                
                self.metrics.append(FinancialMetric(
                    name="Debt-to-Equity Ratio",
                    value=debt_to_equity,
                    unit="%",
                    benchmark=self.BENCHMARKS["debt_to_equity"],
                    interpretation="Lower ratio indicates less financial leverage"
                ))
            
            # Asset-to-Equity Ratio
            if equity > 0:
                asset_to_equity = assets / equity
                self.metrics.append(FinancialMetric(
                    name="Asset-to-Equity Ratio",
                    value=asset_to_equity,
                    unit="x",
                    interpretation="Shows financial leverage"
                ))
    
    def _assess_financial_health(self, metrics: Dict):
        """Assess overall financial health and identify risks"""
        
        # Helper function to extract numeric value
        def extract_number(value):
            if isinstance(value, (int, float)):
                return float(value)
            if isinstance(value, str):
                import re
                cleaned = re.sub(r'[^0-9.]', '', value)
                try:
                    return float(cleaned) if cleaned else 0
                except:
                    return 0
            return 0
        
        # Revenue Analysis
        revenue = extract_number(metrics.get("revenue", 0))
        if revenue < 100:
            self.risks.add_risk(
                "low_revenue",
                RiskLevel.HIGH,
                "Revenue below 100 Cr - consider market expansion",
                "May limit growth potential"
            )
        
        # Profitability Analysis
        profit = extract_number(metrics.get("profit", 0))
        if revenue > 0:
            profit_margin = (profit / revenue) * 100
            if profit_margin < 5:
                self.risks.add_risk(
                    "low_profitability",
                    RiskLevel.HIGH,
                    "Profit margin below 5% - review cost structure",
                    "Tight margins limit investment capacity"
                )
        
        # Asset Utilization
        assets = extract_number(metrics.get("assets", 0))
        if assets > 0 and revenue > 0:
            asset_turnover = revenue / assets
            if asset_turnover < 0.5:
                self.risks.add_risk(
                    "poor_asset_utilization",
                    RiskLevel.MEDIUM,
                    "Asset turnover below 0.5 - capital underutilized",
                    "Assets not generating sufficient revenue"
                )
    
    def generate_report(self, original_data: Dict = None) -> Dict:
        """Generate comprehensive financial analysis report"""
        
        # Summary statistics
        healthy_metrics = sum(1 for m in self.metrics if m.is_healthy)
        total_metrics = len(self.metrics)
        health_score = (healthy_metrics / total_metrics * 100) if total_metrics > 0 else 0
        
        report = {
            "summary": {
                "total_metrics_calculated": total_metrics,
                "healthy_metrics": healthy_metrics,
                "financial_health_score": round(health_score, 2),
                "overall_risk_level": self.risks.get_overall_risk_level().value,
                "generated_at": datetime.now().isoformat()
            },
            "metrics": [m.to_dict() for m in self.metrics],
            "risks": self.risks.to_dict(),
            "recommendations": self._generate_recommendations(health_score),
            "original_company_data": {
                "company_name": original_data.get("company_name", "N/A") if original_data else "N/A",
                "fiscal_year": original_data.get("fiscal_year", "N/A") if original_data else "N/A"
            } if original_data else {}
        }
        
        return report
    
    def _generate_recommendations(self, health_score: float) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        if health_score < 50:
            recommendations.append("⚠️ CRITICAL: Address fundamental financial health issues")
        elif health_score < 75:
            recommendations.append("⚠️ Improve several financial metrics")
        else:
            recommendations.append("✓ Financial metrics are generally healthy")
        
        # Risk-based recommendations
        for risk_type, risk_data in self.risks.risks.items():
            level = risk_data["level"]
            if level in ["high", "critical"]:
                recommendations.append(f"Address {risk_type}: {risk_data['description']}")
        
        # Metric-based recommendations
        low_metrics = [m for m in self.metrics if not m.is_healthy]
        if low_metrics:
            recommendations.append(f"Improve {len(low_metrics)} underperforming metrics: {', '.join([m.name for m in low_metrics[:3]])}")
        
        if not recommendations:
            recommendations.append("Maintain current financial performance trends")
        
        return recommendations


class TrendAnalyzer:
    """Analyzes trends across multiple periods"""
    
    def __init__(self):
        self.periods: List[Dict] = []
    
    def add_period(self, period_label: str, metrics: Dict):
        """Add metrics for a period"""
        self.periods.append({
            "period": period_label,
            "metrics": metrics
        })
    
    def calculate_trends(self) -> Dict:
        """Calculate year-over-year trends"""
        if len(self.periods) < 2:
            return {"status": "insufficient_data", "message": "Need at least 2 periods for trend analysis"}
        
        trends = {}
        
        # Calculate changes between periods
        for i in range(1, len(self.periods)):
            prev_period = self.periods[i-1]
            curr_period = self.periods[i]
            
            period_label = f"{prev_period['period']} to {curr_period['period']}"
            trends[period_label] = {}
            
            # Compare common metrics
            for metric_name in prev_period['metrics']:
                if metric_name in curr_period['metrics']:
                    prev_val = float(prev_period['metrics'][metric_name])
                    curr_val = float(curr_period['metrics'][metric_name])
                    
                    if prev_val != 0:
                        change_pct = ((curr_val - prev_val) / prev_val) * 100
                        trends[period_label][metric_name] = {
                            "previous": prev_val,
                            "current": curr_val,
                            "change_pct": round(change_pct, 2),
                            "trend": "↑" if change_pct > 0 else "↓" if change_pct < 0 else "→"
                        }
        
        return {
            "status": "success",
            "periods_analyzed": len(self.periods),
            "trends": trends
        }


def test_analytics_engine():
    """Test the analytics engine"""
    
    # Sample financial data
    sample_data = {
        "company_name": "TechCorp Financial Solutions Limited",
        "fiscal_year": "April 1, 2025 - March 31, 2026",
        "key_financial_metrics": {
            "revenue": 450.50,
            "profit": 78.45,
            "assets": 1245.80,
            "equity": 550.00
        }
    }
    
    analyzer = FinancialAnalyzer()
    report = analyzer.analyze_financial_data(sample_data)
    
    print("\n" + "="*60)
    print("FINANCIAL ANALYSIS REPORT")
    print("="*60)
    print(f"\nCompany: {report['original_company_data'].get('company_name', 'N/A')}")
    print(f"Period: {report['original_company_data'].get('fiscal_year', 'N/A')}")
    
    print(f"\n📊 FINANCIAL HEALTH SCORE: {report['summary']['financial_health_score']}%")
    print(f"✓ Healthy Metrics: {report['summary']['healthy_metrics']}/{report['summary']['total_metrics_calculated']}")
    print(f"⚠️  Risk Level: {report['summary']['overall_risk_level'].upper()}")
    
    print("\n📈 KEY METRICS:")
    for metric in report['metrics']:
        status = "✓" if metric['is_healthy'] else "✗"
        print(f"\n  {status} {metric['name']}")
        print(f"      Value: {metric['value']} {metric['unit']}")
        if metric['benchmark']:
            print(f"      Benchmark: {metric['benchmark']} {metric['unit']}")
        print(f"      {metric['interpretation']}")
    
    print("\n⚠️  IDENTIFIED RISKS:")
    if report['risks']['identified_risks'] > 0:
        for risk_type, risk_data in report['risks']['risks'].items():
            print(f"  • {risk_type}: {risk_data['description']}")
    else:
        print("  No critical risks identified")
    
    print("\n💡 RECOMMENDATIONS:")
    for i, rec in enumerate(report['recommendations'], 1):
        print(f"  {i}. {rec}")
    
    # Test trend analysis
    print("\n" + "="*60)
    print("TREND ANALYSIS")
    print("="*60)
    
    trend_analyzer = TrendAnalyzer()
    trend_analyzer.add_period("FY 2024-25", {"revenue": 400, "profit": 60, "assets": 1100})
    trend_analyzer.add_period("FY 2025-26", {"revenue": 450.50, "profit": 78.45, "assets": 1245.80})
    
    trends = trend_analyzer.calculate_trends()
    
    if trends.get('status') == 'success':
        print(f"\nPeriods Analyzed: {trends['periods_analyzed']}")
        for period, metrics in trends['trends'].items():
            print(f"\n{period}:")
            for metric, data in metrics.items():
                print(f"  {metric}: {data['trend']} {data['change_pct']}% (from {data['previous']} to {data['current']})")
    
    return report


if __name__ == "__main__":
    test_analytics_engine()
