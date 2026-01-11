def validate_security(infrastructure):
    """
    Check infrastructure for security issues
    Returns list of security issues
    """
    issues = []
    
    for resource in infrastructure["resources"]:
        
        # Check 1: RDS encryption
        if resource["type"] == "rds":
            encrypted = resource.get("encrypted", False)
            storage_encrypted = resource.get("storage_encrypted", False)
            
            if not (encrypted or storage_encrypted):
                issues.append({
                    "resource": resource["name"],
                    "issue": "Database encryption is not enabled. Sensitive data may be exposed.",
                    "severity": "high",
                    "recommendation": "Enable storage_encrypted=true to encrypt data at rest using AWS KMS."
                })
            
            # NEW: Check backup retention
            backup_retention = resource.get("backup_retention_period", 0)
            if backup_retention == 0 or backup_retention is None:
                issues.append({
                    "resource": resource["name"],
                    "issue": "Automated backups are not configured.",
                    "severity": "medium",
                    "recommendation": "Configure backup_retention_period (minimum 7 days) for disaster recovery."
                })
        
        # Check 2: EC2 in public subnet
        if resource["type"] == "ec2":
            subnet_id = resource.get("subnet_id")
            if subnet_id:
                subnet = next((r for r in infrastructure["resources"] 
                              if r["id"] == subnet_id), None)
                
                if subnet and subnet.get("subnet_type") == "public":
                    issues.append({
                        "resource": resource["name"],
                        "issue": "EC2 instance is deployed in a public subnet, directly exposed to the internet.",
                        "severity": "high",
                        "recommendation": "Move instance to a private subnet and use NAT Gateway or bastion host for access."
                    })
            
            # NEW: Check EBS encryption
            ebs_encrypted = resource.get("ebs_encrypted", False)
            if not ebs_encrypted:
                issues.append({
                    "resource": resource["name"],
                    "issue": "EBS volumes are not encrypted.",
                    "severity": "medium",
                    "recommendation": "Enable EBS encryption to protect data at rest."
                })
            
            # NEW: Check security group restrictions
            restricted_sg = resource.get("restricted_sg", False)
            if not restricted_sg:
                issues.append({
                    "resource": resource["name"],
                    "issue": "Security group rules may be too permissive.",
                    "severity": "medium",
                    "recommendation": "Implement least privilege access with restricted security group rules."
                })
        
        # Check 3: RDS in public subnet (CRITICAL)
        if resource["type"] == "rds":
            subnet_id = resource.get("subnet_id")
            if subnet_id:
                subnet = next((r for r in infrastructure["resources"] 
                              if r["id"] == subnet_id), None)
                
                if subnet and subnet.get("subnet_type") == "public":
                    issues.append({
                        "resource": resource["name"],
                        "issue": "Database in public subnet (CRITICAL SECURITY RISK)",
                        "severity": "high",
                        "recommendation": "Move database to private subnet immediately"
                    })
        
        # NEW: Check 4: VPC Flow Logs
        if resource["type"] == "vpc":
            flow_logs = resource.get("flow_logs_enabled", False)
            if not flow_logs:
                issues.append({
                    "resource": resource["name"],
                    "issue": "VPC Flow Logs are not enabled for network monitoring.",
                    "severity": "low",
                    "recommendation": "Enable VPC Flow Logs to monitor network traffic and detect anomalies."
                })
    
    # Check 5: VPC CIDR validation
    vpcs = [r for r in infrastructure["resources"] if r["type"] == "vpc"]
    for vpc in vpcs:
        cidr = vpc.get("cidr", "")
        if not cidr or "/" not in cidr:
            issues.append({
                "resource": vpc["name"],
                "issue": "VPC CIDR block not properly configured",
                "severity": "medium",
                "recommendation": "Use proper CIDR notation (e.g., 10.0.0.0/16)"
            })
    
    return issues
    """
    Check infrastructure for security issues
    Returns list of security issues
    """
    issues = []
    
    for resource in infrastructure["resources"]:
        
        # Check 1: RDS encryption
        if resource["type"] == "rds":
            if not resource.get("encrypted", False):
                issues.append({
                    "resource": resource["name"],
                    "issue": "Database is not encrypted at rest",
                    "severity": "high",
                    "recommendation": "Enable storage_encrypted = true"
                })
        
        # Check 2: EC2 in public subnet
        if resource["type"] == "ec2":
            # Find the subnet this EC2 is in
            subnet_id = resource.get("subnet_id")
            if subnet_id:
                subnet = next((r for r in infrastructure["resources"] 
                              if r["id"] == subnet_id), None)
                
                if subnet and subnet.get("subnet_type") == "public":
                    issues.append({
                        "resource": resource["name"],
                        "issue": "EC2 instance in public subnet (exposed to internet)",
                        "severity": "medium",
                        "recommendation": "Consider using a bastion host or VPN"
                    })
        
        # Check 3: RDS in public subnet
        if resource["type"] == "rds":
            subnet_id = resource.get("subnet_id")
            if subnet_id:
                subnet = next((r for r in infrastructure["resources"] 
                              if r["id"] == subnet_id), None)
                
                if subnet and subnet.get("subnet_type") == "public":
                    issues.append({
                        "resource": resource["name"],
                        "issue": "Database in public subnet (CRITICAL SECURITY RISK)",
                        "severity": "high",
                        "recommendation": "Move database to private subnet immediately"
                    })
    
    # Check 4: VPC without proper CIDR
    vpcs = [r for r in infrastructure["resources"] if r["type"] == "vpc"]
    for vpc in vpcs:
        cidr = vpc.get("cidr", "")
        if not cidr or not "/" in cidr:
            issues.append({
                "resource": vpc["name"],
                "issue": "VPC CIDR block not properly configured",
                "severity": "medium",
                "recommendation": "Use proper CIDR notation (e.g., 10.0.0.0/16)"
            })
    
    return issues


# Test function
if __name__ == "__main__":
    from parser import parse_text
    
    test_cases = [
        "Create VPC with public EC2 and private RDS",
        "Create VPC with EC2 and encrypted RDS database"
    ]
    
    for desc in test_cases:
        print(f"\n📝 Testing: {desc}")
        infra = parse_text(desc)
        issues = validate_security(infra)
        
        if issues:
            print(f"⚠️  Found {len(issues)} security issues:")
            for issue in issues:
                print(f"   [{issue['severity'].upper()}] {issue['resource']}: {issue['issue']}")
        else:
            print("✅ No security issues found!")